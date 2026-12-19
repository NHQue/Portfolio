import React, {
  Suspense,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
  useMemo,
} from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { PerspectiveCamera, Environment, useGLTF } from '@react-three/drei'
import ContactShadow from './ContactShadow'
import { useSpring, a } from '@react-spring/three'
import Model, { modelBounds } from '../Models/Model'

import { projects } from '../Projects'

// ---- Order of the models in the carousel ------------------------------------
// Names of the models in Models.glb (the same as their ids in Projects.js),
// first shown first. Models missing from this list come after these, in
// their order in the file.
const MODEL_ORDER = [
  'AlterHafen',
  'SummerSchool_THN-Frame',
  'ZenbuKokoMeditationPlatform',
  'SVEFFSSchwandorf',
  'Supersonic',
  'OfficeBuilding',
  'SummerSchool_THN-Pavillon',
  'Loewensaal',
  'KuwaitInternationalAirport',
  'ProArbeitDietzenbach',
  'Hellerhoefe',
  'InstituteForApiculture',
  'KITAMattenberg',
  'OneRoofGeneva',
  'BridgesLandesgartenschau',
  'SportCenter',
  'FacadeHeatReservoir',
  'RödlCampus',
  'BusbetriebshofMoosach',
]

// The models in MODEL_ORDER's order, then any others
function orderModels(children) {
  const byName = new Map(children.map((c) => [c.name, c]))
  const ordered = []
  for (const name of MODEL_ORDER) {
    const model = byName.get(name)
    if (model) {
      ordered.push(model)
      byName.delete(name)
    } else {
      console.warn(`MODEL_ORDER: no model named "${name}" in Models.glb`)
    }
  }
  return [...ordered, ...byName.values()]
}

// ---- Tweakables -----------------------------------------------------------
const SPACING = 0.75 // distance between models: one model per view
const FILL = 0.8 // share of the visible width/height a model may take up
const FILL_PORTRAIT = 1.0 // the same on tall (phone) screens
// Phones (stacked layout, as in styles.css): models fitted by their
// footprint to the screen width instead of by their 3D diagonal, so they
// come out larger. Footprint diagonal: the widest a model can get however it
// is turned (the models sit turned in the file, so their x size is not their
// width on screen). 1.1 let the longest models touch the screen edges.
const STACKED = '(max-aspect-ratio: 8/7)'
const FILL_STACKED_WIDTH = 1.0 // share of the screen width, for the footprint diagonal
const FILL_STACKED_HEIGHT = 0.68 // share of the 3D view's height (room for the arrows)
const SIDE_SCALE = 0.55 // neighbours shrink while they slide out
// Ground shadow, in two layers: a tight dark one where the model touches the
// ground, and a wide soft one for the whole model. Sizes are multiples of the
// model's footprint diagonal, so the shadow fits however the model is turned.
const CONTACT_SHADOW = { size: 1.2, opacity: 0.85, blur: 0.6, reach: 0.2 }
const SOFT_SHADOW = { size: 1.8, opacity: 0.6, blur: 2, reach: 1.2 } // reach: share of model height
// Shading on the models: sunlight (casts shadows) against the even light from
// the surroundings (casts none). Less surroundings = darker shadows.
const KEY_LIGHT_INTENSITY = 2
const ENV_INTENSITY = 0.35
const SPIN_SPEED = 0 // rad/s, slow turn of the active model when idle (0 = off)
const DRAG_YAW = 0.01 // rad per px of horizontal drag
const DRAG_TILT = 0.005 // rad per px of vertical drag
const MAX_TILT = 0.6 // rad, how far the model can be tipped towards/away
const CAM_POS = [0, -0.6, 0.85]
const CAM_FOV = 30
const LOOK_AT = [0, -0.83, 0]
const CENTER_Y = LOOK_AT[1] // models are centred on the point the camera looks at
const CLICK_TOLERANCE = 5 // px a pointer may move and still count as a click
// Phones (mobile view, touch): a quick flick sideways changes project; a
// slower drag turns the model at once, no resting needed
const HOLD_MS = 120 // ms after touching down in which a fast move is a swipe
const HOLD_SLOP = 12 // px the finger moves before the gesture is decided
const SWIPE_SPEED = 0.5 // px/ms: faster than this right away is a swipe
const SWIPE_MIN = 40 // px sideways for a swipe to change project
// Larger screens: the mouse wheel over the models changes project
const WHEEL_THRESHOLD = 40 // accumulated wheel delta to change slide
const WHEEL_COOLDOWN = 650 // ms between wheel-triggered slides
// ---------------------------------------------------------------------------

const CAM_DIST = Math.hypot(
  CAM_POS[0] - LOOK_AT[0],
  CAM_POS[1] - LOOK_AT[1],
  CAM_POS[2] - LOOK_AT[2],
)
// How far the camera looks down
const CAM_PITCH = Math.atan2(CAM_POS[1] - LOOK_AT[1], CAM_POS[2] - LOOK_AT[2])

// What the camera sees at the model's distance (world units)
function visibleSize(aspect) {
  const height = 2 * CAM_DIST * Math.tan(THREE.MathUtils.degToRad(CAM_FOV / 2))
  return { width: height * aspect, height }
}

// How big a model may be, from what the camera sees at the model's distance.
// The canvas is often tall and narrow (it shares the screen with the text),
// so the smaller of visible width and height decides.
function fitSpan(aspect) {
  const visibleHeight =
    2 * CAM_DIST * Math.tan(THREE.MathUtils.degToRad(CAM_FOV / 2))
  const visibleWidth = visibleHeight * aspect
  // On tall screens (phones) the width decides, and the 3D diagonal is a
  // cautious measure: let the model use more of it there
  const fill = aspect < 1 ? FILL_PORTRAIT : FILL
  return fill * Math.min(visibleWidth, visibleHeight)
}

// Geometry often sits off its origin, and models differ a lot in size and
// shape: shift each model's centre onto the pivot, and scale it so its 3D
// diagonal fits the view. The diagonal is the same from every angle, so the
// model stays inside the view however it is turned.
function computeFit(child, span, stackedView) {
  const box = modelBounds(child)
  if (box.isEmpty())
    return { offset: [0, 0, 0], scale: 1, halfHeight: 0, footprint: 0 }
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  let scale = span / Math.max(size.length(), 1e-6)
  if (stackedView) {
    // Phones: as wide as the screen allows, and as high as the view allows.
    // The camera looks down a little (CAM_PITCH), so the height on screen is
    // the model's height plus some of its depth.
    const footprint = Math.max(Math.hypot(size.x, size.z), 1e-6)
    const screenHeight = Math.max(
      size.y * Math.cos(CAM_PITCH) + footprint * Math.sin(CAM_PITCH),
      1e-6,
    )
    scale = Math.min(
      (FILL_STACKED_WIDTH * stackedView.width) / footprint,
      (FILL_STACKED_HEIGHT * stackedView.height) / screenHeight,
    )
  }
  return {
    offset: center.negate().toArray(),
    scale,
    // On screen, for placing and sizing the shadow
    halfHeight: (size.y * scale) / 2,
    footprint: Math.hypot(size.x, size.z) * scale,
  }
}

// One model on the track. The active one can be turned by dragging and spins
// slowly when left alone; the others ease back to their front view.
function Slide({ child, fit, x, isActive, input, onClick }) {
  const spinner = useRef()

  const { scale } = useSpring({
    scale: fit.scale * (isActive ? 1 : SIDE_SCALE),
    config: { tension: 200, friction: 26 },
  })

  useFrame((_, delta) => {
    const s = spinner.current
    if (!s) return
    if (isActive) {
      const u = input.current
      s.rotation.y += u.yaw // drag turns the model
      u.yaw = 0
      if (!u.dragging) s.rotation.y += delta * SPIN_SPEED
      s.rotation.x = THREE.MathUtils.lerp(s.rotation.x, u.tilt, 0.2)
    } else {
      s.rotation.y *= 0.9
      s.rotation.x *= 0.9
    }
  })

  // The outer group sits at the centre of the view; the inner one moves the
  // model's own centre onto it, so scaling, turning and tilting all happen
  // around the middle of the model.
  return (
    <a.group position={[x, CENTER_Y, 0]} scale={scale}>
      <group ref={spinner}>
        <group position={fit.offset}>
          <Model group={child} onPointerUp={onClick} />
        </group>
      </group>
    </a.group>
  )
}

// Sun-like light that casts real shadows: the model shading itself (roof on
// slab, floor on floor). Fixed in place while the model turns beneath it, so
// the shadows move across the model. Its shadow area covers one model.
const KEY_LIGHT_DIR = new THREE.Vector3(0.6, 1, 0.45).normalize()
const KEY_LIGHT_DIST = 2

function KeyLight({ span }) {
  const light = useRef()
  const target = useMemo(() => new THREE.Object3D(), [])

  // Fit the shadow camera around the model in the centre slot
  useLayoutEffect(() => {
    const cam = light.current.shadow.camera
    const half = span * 0.6
    cam.left = -half
    cam.right = half
    cam.top = half
    cam.bottom = -half
    cam.near = 0.1
    cam.far = KEY_LIGHT_DIST * 2
    cam.updateProjectionMatrix()
  }, [span])

  const origin = new THREE.Vector3(0, CENTER_Y, 0)
  const position = origin.clone().addScaledVector(KEY_LIGHT_DIR, KEY_LIGHT_DIST)

  return (
    <>
      <primitive object={target} position={origin.toArray()} />
      <directionalLight
        ref={light}
        target={target}
        position={position.toArray()}
        intensity={KEY_LIGHT_INTENSITY}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.002}
        shadow-radius={4}
      />
    </>
  )
}

// Shadow on the ground under the active model, sized to that model. Kept to
// the model's footprint: the default size (10 units) greys out the whole
// lower canvas and shows a hard edge where the canvas meets the text panel.
function GroundShadow({ fit }) {
  if (!fit || !fit.footprint) return null
  const y = CENTER_Y - fit.halfHeight
  // Flat models (a long deck) still get some reach
  const height = Math.max(fit.halfHeight * 2, fit.footprint * 0.25)
  return (
    <>
      <ContactShadow
        position={[0, y - 0.001, 0]}
        scale={fit.footprint * SOFT_SHADOW.size}
        opacity={SOFT_SHADOW.opacity}
        blur={SOFT_SHADOW.blur}
        far={height * SOFT_SHADOW.reach}
        resolution={512}
      />
      <ContactShadow
        position={[0, y - 0.0005, 0]}
        scale={fit.footprint * CONTACT_SHADOW.size}
        opacity={CONTACT_SHADOW.opacity}
        blur={CONTACT_SHADOW.blur}
        far={height * CONTACT_SHADOW.reach}
        resolution={1024}
      />
    </>
  )
}

export default function WorkScene({ onActiveChange, navRef }) {
  const light = useRef()
  const cam = useRef()
  const { gl, size } = useThree()

  const { scene } = useGLTF('/GLTFs/Models.glb')
  const modelGroup = scene.getObjectByName('Models')
  const models = useMemo(
    () => (modelGroup ? orderModels(modelGroup.children) : []),
    [modelGroup],
  )
  const count = models.length

  const [index, setIndex] = useState(0)
  // Refit when the canvas changes shape (window resize, phone rotation)
  const aspect = size.width / Math.max(size.height, 1)
  const span = fitSpan(aspect)
  // Phones: fitted to the screen width (see FILL_STACKED_WIDTH). Checked on
  // every render; a resize re-renders, as `size` changes.
  const stacked = window.matchMedia(STACKED).matches
  const view = visibleSize(aspect)
  const stackedView = stacked ? view : null
  const fits = useMemo(
    () => models.map((m) => computeFit(m, span, stackedView)),
    // aspect too: on phones the fit follows the view's shape, which `span`
    // does not always change with (it stays the same for wide views)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [models, span, stacked, aspect],
  )
  // The light's shadow area has to cover the (larger) models on phones too
  const lightSpan = stacked ? Math.max(view.width, view.height) : span
  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const next = () => setIndex((i) => Math.min(count - 1, i + 1))
  const nextWrapping = () => setIndex((i) => (i + 1) % count)
  // Straight to one model (the dot wheel on phones)
  const goTo = (i) => setIndex(Math.max(0, Math.min(count - 1, i)))

  // Pointer state shared with the active slide
  const input = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
    yaw: 0,
    tilt: 0,
  })

  // New slide starts upright
  useEffect(() => {
    input.current.tilt = 0
  }, [index])

  // Tell the parent which project is centred (for the text panel)
  useEffect(() => {
    const child = models[index]
    if (!onActiveChange) return
    onActiveChange(
      child
        ? {
            meta: projects[child.name] || { name: child.name },
            index,
            total: count,
          }
        : null,
    )
  }, [index, models]) // eslint-disable-line react-hooks/exhaustive-deps

  // Clear the panel when leaving the scene
  useEffect(() => () => onActiveChange && onActiveChange(null), []) // eslint-disable-line react-hooks/exhaustive-deps

  // Let the arrow buttons and the dot wheel drive the carousel
  useEffect(() => {
    if (navRef) navRef.current = { prev, next, goTo }
  }, [navRef, count]) // eslint-disable-line react-hooks/exhaustive-deps

  // The track slides so the active model sits at x = 0
  const { trackX } = useSpring({
    trackX: -index * SPACING,
    config: { tension: 170, friction: 26 },
  })

  // ---- Input: drag to turn, wheel and arrow keys to change slide -----------
  // Mobile view with a finger: a gesture starts undecided ('pending') and is
  // decided once the finger has moved HOLD_SLOP. Fast and within HOLD_MS of
  // touching down: a swipe (changes project on release, sideways). Anything
  // slower, or after a short rest: a turn, like dragging with the mouse.
  useEffect(() => {
    const el = gl.domElement

    const onDown = (e) => {
      const finger =
        e.pointerType === 'touch' && window.matchMedia(STACKED).matches
      Object.assign(input.current, {
        dragging: true,
        lastX: e.clientX,
        lastY: e.clientY,
        startX: e.clientX,
        startY: e.clientY,
        downAt: performance.now(),
        moved: 0,
        mode: finger ? 'pending' : 'turn',
      })
      el.style.cursor = 'var(--cursor-dot-hover)' // black dot while dragging
    }
    const onMove = (e) => {
      const u = input.current
      if (!u.dragging) return
      let dx = e.clientX - u.lastX
      let dy = e.clientY - u.lastY
      u.lastX = e.clientX
      u.lastY = e.clientY
      u.moved += Math.abs(dx) + Math.abs(dy)
      if (u.mode === 'pending') {
        const away = Math.hypot(e.clientX - u.startX, e.clientY - u.startY)
        if (away <= HOLD_SLOP) return // too little to tell yet
        // A flick right after touching down is a swipe (the model stays as
        // it is); a slower drag, or one after a short rest, turns it
        const elapsed = performance.now() - u.downAt
        const fast = elapsed < HOLD_MS && away / Math.max(elapsed, 1) > SWIPE_SPEED
        u.mode = fast ? 'swipe' : 'turn'
        if (u.mode === 'swipe') return
        // Turn from the start, so the bit moved while undecided is not lost
        dx = e.clientX - u.startX
        dy = e.clientY - u.startY
      }
      if (u.mode !== 'turn') return
      u.yaw += dx * DRAG_YAW
      u.tilt = THREE.MathUtils.clamp(
        u.tilt + dy * DRAG_TILT,
        -MAX_TILT,
        MAX_TILT,
      )
    }
    const onUp = (e) => {
      const u = input.current
      if (!u.dragging) return // pointerleave after pointerup
      u.dragging = false
      el.style.cursor = '' // back to the orange dot
      if (u.mode !== 'swipe' || e.type === 'pointercancel') return
      // Mostly sideways: finger to the left shows the next project
      const dx = e.clientX - u.startX
      const dy = e.clientY - u.startY
      if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return
      if (dx < 0) next()
      else prev()
    }
    // Larger screens: the wheel over the models changes project. In the
    // mobile view it is left to the page, which changes section (App.js).
    let wheelSum = 0
    let lastWheel = 0
    const onWheel = (e) => {
      if (window.matchMedia(STACKED).matches) return
      e.preventDefault()
      const now = performance.now()
      if (now - lastWheel < WHEEL_COOLDOWN) return
      wheelSum += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (Math.abs(wheelSum) < WHEEL_THRESHOLD) return
      const dir = Math.sign(wheelSum)
      wheelSum = 0
      lastWheel = now
      setIndex((i) => Math.max(0, Math.min(count - 1, i + dir)))
    }
    const onKey = (e) => {
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }

    // iPhone: a finger resting on the view (to turn the model) brought up the
    // text magnifier. Cancelling the touch's default stops that; the pointer
    // events above still arrive, and a tap is read from pointerup, not click.
    const onTouchStart = (e) => e.preventDefault()
    el.addEventListener('touchstart', onTouchStart, { passive: false })

    el.style.touchAction = 'none' // dragging turns the model on touch screens too
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('pointerleave', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    return () => {
      el.style.cursor = ''
      el.style.touchAction = ''
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerleave', onUp)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('keydown', onKey)
    }
  }, [gl, count]) // eslint-disable-line react-hooks/exhaustive-deps

  // A click (not a drag) on the active model shows the next project; after the
  // last one it starts again at the first. Clicking a neighbour centres it.
  const handleSlideClick = (i) => (e) => {
    if (input.current.moved > CLICK_TOLERANCE) return
    e.stopPropagation()
    if (i === index) nextWrapping()
    else setIndex(i)
  }

  // Camera looks at the centre slot; the point light follows the mouse
  useEffect(() => {
    if (cam.current) cam.current.lookAt(...LOOK_AT)
  }, [])
  useFrame((state) => {
    light.current.position.x = state.mouse.x * 20
    light.current.position.y = state.mouse.y * 20
  })

  return (
    <>
      <PerspectiveCamera
        ref={cam}
        makeDefault
        position={CAM_POS}
        fov={CAM_FOV}
      />

      <ambientLight intensity={0.3} />
      <pointLight ref={light} position-z={-15} intensity={1} color="#F8C069" />
      <KeyLight span={lightSpan} />

      <Suspense fallback={null}>
        <a.group position-x={trackX}>
          {models.map((child, i) => (
            <Slide
              key={child.uuid}
              child={child}
              fit={fits[i]}
              x={i * SPACING}
              isActive={i === index}
              input={input}
              onClick={handleSlideClick(i)}
            />
          ))}
        </a.group>

        <Environment preset="warehouse" environmentIntensity={ENV_INTENSITY} />

        <GroundShadow fit={fits[index]} />
      </Suspense>
    </>
  )
}

useGLTF.preload('/GLTFs/Models.glb')
