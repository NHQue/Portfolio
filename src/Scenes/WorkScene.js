import React, { Suspense, useEffect, useState, useRef, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import {
  PerspectiveCamera,
  Environment,
  ContactShadows,
  useGLTF,
} from '@react-three/drei'
import { useSpring, a } from '@react-spring/three'
import Model, { modelBounds } from '../Models/Model'

import { projects } from '../Projects'

// ---- Tweakables -----------------------------------------------------------
const SPACING = 0.75 // distance between models: one model per view
const FILL = 0.8 // share of the visible width/height a model may take up
const SIDE_SCALE = 0.55 // neighbours shrink while they slide out
// Ground shadow, in two layers: a tight dark one where the model touches the
// ground, and a wide soft one for the whole model. Sizes are multiples of the
// model's footprint diagonal, so the shadow fits however the model is turned.
const CONTACT_SHADOW = { size: 1.2, opacity: 0.55, blur: 0.8, reach: 0.15 }
const SOFT_SHADOW = { size: 1.8, opacity: 0.3, blur: 2.5, reach: 1.2 } // reach: share of model height
const SPIN_SPEED =0.25 // rad/s, slow turn of the active model when idle
const DRAG_YAW = 0.01 // rad per px of horizontal drag
const DRAG_TILT = 0.005 // rad per px of vertical drag
const MAX_TILT = 0.6 // rad, how far the model can be tipped towards/away
const CAM_POS = [0, -0.6, 0.85]
const CAM_FOV = 30
const LOOK_AT = [0, -0.83, 0]
const CENTER_Y = LOOK_AT[1] // models are centred on the point the camera looks at
const CLICK_TOLERANCE = 5 // px a pointer may move and still count as a click
const WHEEL_THRESHOLD = 40 // accumulated wheel delta to change slide
const WHEEL_COOLDOWN = 650 // ms between wheel-triggered slides
// ---------------------------------------------------------------------------

const CAM_DIST = Math.hypot(
  CAM_POS[0] - LOOK_AT[0],
  CAM_POS[1] - LOOK_AT[1],
  CAM_POS[2] - LOOK_AT[2],
)

// How big a model may be, from what the camera sees at the model's distance.
// The canvas is often tall and narrow (it shares the screen with the text),
// so the smaller of visible width and height decides.
function fitSpan(aspect) {
  const visibleHeight = 2 * CAM_DIST * Math.tan(THREE.MathUtils.degToRad(CAM_FOV / 2))
  const visibleWidth = visibleHeight * aspect
  return FILL * Math.min(visibleWidth, visibleHeight)
}

// Geometry often sits off its origin, and models differ a lot in size and
// shape: shift each model's centre onto the pivot, and scale it so its 3D
// diagonal fits the view. The diagonal is the same from every angle, so the
// model stays inside the view however it is turned.
function computeFit(child, span) {
  const box = modelBounds(child)
  if (box.isEmpty()) return { offset: [0, 0, 0], scale: 1, halfHeight: 0, footprint: 0 }
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  const scale = span / Math.max(size.length(), 1e-6)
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

// Shadow on the ground under the active model, sized to that model. Kept to
// the model's footprint: the default size (10 units) greys out the whole
// lower canvas and shows a hard edge where the canvas meets the text panel.
function GroundShadow({ fit }) {
  if (!fit || !fit.footprint) return null
  const y = CENTER_Y - fit.halfHeight
  const height = fit.halfHeight * 2
  return (
    <>
      <ContactShadows
        position={[0, y - 0.001, 0]}
        scale={fit.footprint * SOFT_SHADOW.size}
        opacity={SOFT_SHADOW.opacity}
        blur={SOFT_SHADOW.blur}
        far={Math.max(height * SOFT_SHADOW.reach, 0.01)}
        resolution={512}
      />
      <ContactShadows
        position={[0, y - 0.0005, 0]}
        scale={fit.footprint * CONTACT_SHADOW.size}
        opacity={CONTACT_SHADOW.opacity}
        blur={CONTACT_SHADOW.blur}
        far={Math.max(height * CONTACT_SHADOW.reach, 0.005)}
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
  const models = modelGroup ? modelGroup.children : []
  const count = models.length

  const [index, setIndex] = useState(0)
  // Refit when the canvas changes shape (window resize, phone rotation)
  const aspect = size.width / Math.max(size.height, 1)
  const span = fitSpan(aspect)
  const fits = useMemo(() => models.map((m) => computeFit(m, span)), [models, span])
  const prev = () => setIndex((i) => Math.max(0, i - 1))
  const next = () => setIndex((i) => Math.min(count - 1, i + 1))
  const nextWrapping = () => setIndex((i) => (i + 1) % count)

  // Pointer state shared with the active slide
  const input = useRef({ dragging: false, lastX: 0, lastY: 0, moved: 0, yaw: 0, tilt: 0 })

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

  // Let the panel's arrow buttons drive the carousel
  useEffect(() => {
    if (navRef) navRef.current = { prev, next }
  }, [navRef, count]) // eslint-disable-line react-hooks/exhaustive-deps

  // The track slides so the active model sits at x = 0
  const { trackX } = useSpring({
    trackX: -index * SPACING,
    config: { tension: 170, friction: 26 },
  })

  // ---- Input: drag to turn, wheel and arrow keys to change slide -----------
  useEffect(() => {
    const el = gl.domElement
    let wheelSum = 0
    let lastWheel = 0

    const onDown = (e) => {
      Object.assign(input.current, {
        dragging: true,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: 0,
      })
      el.style.cursor = 'grabbing'
    }
    const onMove = (e) => {
      const u = input.current
      if (!u.dragging) return
      const dx = e.clientX - u.lastX
      const dy = e.clientY - u.lastY
      u.lastX = e.clientX
      u.lastY = e.clientY
      u.moved += Math.abs(dx) + Math.abs(dy)
      u.yaw += dx * DRAG_YAW
      u.tilt = THREE.MathUtils.clamp(u.tilt + dy * DRAG_TILT, -MAX_TILT, MAX_TILT)
    }
    const onUp = () => {
      input.current.dragging = false
      el.style.cursor = 'grab'
    }
    const onWheel = (e) => {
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

    el.style.touchAction = 'none' // dragging turns the model on touch screens too
    el.style.cursor = 'grab'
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
      <PerspectiveCamera ref={cam} makeDefault position={CAM_POS} fov={CAM_FOV} />

      <ambientLight intensity={0.5} />
      <pointLight ref={light} position-z={-15} intensity={1} color="#F8C069" />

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

        <Environment preset="warehouse" />

        <GroundShadow fit={fits[index]} />
      </Suspense>
    </>
  )
}

useGLTF.preload('/GLTFs/Models.glb')
