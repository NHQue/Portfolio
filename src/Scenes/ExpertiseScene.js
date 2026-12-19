import React, { useRef, useState, useEffect, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  PerspectiveCamera,
  Environment,
  ContactShadows,
  useGLTF,
  Html,
  Float,
  PresentationControls,
} from '@react-three/drei'

const SCREEN_IMAGES = {
  structural: '/pictures/structural.gif',
  parametric: '/pictures/parametric.gif',
  data_visualization: '/pictures/data_visualization.gif',
  coding: '/pictures/coding.gif',
}
const DEFAULT_IMAGE = SCREEN_IMAGES.structural

// The same animations as videos, shown instead of the GIFs on the Expertise
// page: about 1.7 MB together instead of about 60 MB. Made from the GIFs with
// ffmpeg (H.264 MP4).
// A video cannot be see-through. Where a GIF was, its video is white there,
// and `blend` lets the page grey show through instead (the CSS class
// .expertise-video-blend). A grey fill never matched the page exactly: the
// browser shifts video colours slightly, which showed as a thin frame.
const SCREEN_VIDEOS = {
  structural: { src: '/pictures/structural.mp4', blend: true },
  data_visualization: { src: '/pictures/data_visualization.mp4' }, // solid
  coding: { src: '/pictures/coding.mp4', blend: true },
}

const CLICK_TOLERANCE = 5 // px the pointer may move and still count as a click

// Phones (mobile view, touch): a swipe sideways over the image or video
// changes expertise, as a swipe over the models does on Work. Finger to the
// left shows the next one, to the right the one before.
const STACKED = '(max-aspect-ratio: 8/7)'
const SWIPE_MIN = 40 // px sideways for a swipe to count
// Larger screens: the mouse wheel over the image or video changes expertise,
// as the wheel over the models does on Work. In the mobile view the wheel is
// left to the page, which changes section (App.js).
const WHEEL_THRESHOLD = 40 // accumulated wheel delta to change expertise
const WHEEL_COOLDOWN = 650 // ms between wheel-triggered changes
function useSwipe(onPrev, onNext) {
  const start = useRef(null)
  const wheel = useRef({ sum: 0, last: 0 })
  return {
    onWheel: (e) => {
      if (window.matchMedia(STACKED).matches) return
      const w = wheel.current
      const now = performance.now()
      if (now - w.last < WHEEL_COOLDOWN) return
      w.sum += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (Math.abs(w.sum) < WHEEL_THRESHOLD) return
      const dir = Math.sign(w.sum)
      w.sum = 0
      w.last = now
      if (dir > 0) onNext?.()
      else onPrev?.()
    },
    onTouchStart: (e) => {
      const t = e.touches[0]
      start.current =
        e.touches.length === 1 && window.matchMedia(STACKED).matches
          ? { x: t.clientX, y: t.clientY }
          : null
    },
    onTouchEnd: (e) => {
      const s = start.current
      start.current = null
      if (!s) return
      const t = e.changedTouches[0]
      const dx = t.clientX - s.x
      const dy = t.clientY - s.y
      if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return
      if (dx < 0) onNext?.()
      else onPrev?.()
    },
    onTouchCancel: () => {
      start.current = null
    },
  }
}

// Tells a click from a drag (dragging turns the laptop).
function useClick(onClick) {
  const downAt = useRef(null)
  return {
    onPointerDown: (e) => {
      downAt.current = { x: e.clientX, y: e.clientY }
    },
    onPointerUp: (e) => {
      const start = downAt.current
      downAt.current = null
      if (!start || !onClick) return
      if (
        Math.hypot(e.clientX - start.x, e.clientY - start.y) < CLICK_TOLERANCE
      ) {
        e.stopPropagation()
        onClick()
      }
    },
  }
}

// ── Laptop ────────────────────────────────────────────────────────────────────
function Laptop({ screenUrl, onClick }) {
  const laptop = useGLTF('/GLTFs/Laptop.glb')
  const click = useClick(onClick)

  return (
    <PresentationControls
      global={false}
      rotation={[0.13, 0.1, 0]}
      polar={[-0.4, 0.2]}
      azimuth={[-1, 0.75]}
      damping={0.1}
      snap
    >
      <Float rotationIntensity={0.3}>
        <rectAreaLight
          width={2.5}
          height={1.65}
          intensity={40}
          color="#ffe0a0"
          rotation={[-0.1, Math.PI, 0]}
          position={[0, 0.55, -1.15]}
        />

        <primitive object={laptop.scene} position-y={-1.2} {...click}>
          {/* The screen is an HTML image laid onto the lid */}
          <Html
            transform
            wrapperClass="laptopScreen"
            distanceFactor={1.3}
            position={[-0.24, 1.17, -1.1]}
            rotation-x={-0.18}
            style={{ width: '1024px', height: '670px', overflow: 'hidden' }}
          >
            <img
              src={screenUrl}
              alt=""
              draggable={false}
              {...click}
              style={{
                width: '1024px',
                height: '670px',
                objectFit: 'cover',
                objectPosition: 'center',
                display: 'block',
                cursor: 'pointer',
              }}
            />
          </Html>
        </primitive>
      </Float>
    </PresentationControls>
  )
}

// Laptop is switched off for now (see the scene below); preloading it again
// is only needed when it comes back.
// useGLTF.preload('/GLTFs/Laptop.glb')

// ── Image on its own (instead of on the laptop screen) ───────────────────────
// A plain image laid over the canvas (see App.js), not part of the 3D scene.
// Image sequences: single frames played by the page, each with its title,
// instead of a GIF (a page cannot tell which frame a GIF shows, so titles
// could not follow it). Frames are public/pictures/<folder>/01.webp, 02.webp, …
// one per title, made from the GIF of the same name.
// (Structural shows public/pictures/structural.gif without titles.)
const FRAME_SEQUENCES = {
  parametric: {
    folder: '/pictures/parametric',
    frameMs: 1000, // how long each frame shows, as in the GIF
    // Where the title starts: share of the image width from its left edge.
    // 0.119 = the bridge's left end (the image has empty space around it).
    titleInset: 0.119,
    // The GIF's steps 1–5 (floating in and lifting span 2, adding spans 1
    // and 3, gap closure, load transfer span 1) and its last step (creep and
    // shrinkage until t = ∞) are left out
    titles: [
      'Load transfer (precast elements span 3)',
      'Casting in-situ concrete, stage 1 - span 1',
      'Casting in-situ concrete, stage 2 - span 3',
      'Casting in-situ concrete, stage 3 - span 2',
      'Casting in-situ concrete, stage 4 - gap closure span 1',
      'Casting in-situ concrete, stage 5 - gap closure span 3',
      'Composite action',
      'Creep and shrinkage until opening to traffic, step 1',
      'Creep and shrinkage until opening to traffic, step 2',
      'UDL permanent share, creep and shrinkage, step 1',
      'UDL permanent share, creep and shrinkage, step 3',
    ],
  },
}

const pad = (n) => String(n).padStart(2, '0')
const frameUrl = (folder, i) => `${folder}/${pad(i + 1)}.webp`

// Every video and frame the Expertise page shows, so they can be loaded
// ahead while Home is open (PreloadMedia in Loading.js)
export function expertiseMediaUrls() {
  const videos = Object.values(SCREEN_VIDEOS).map((v) => v.src)
  const frames = Object.values(FRAME_SEQUENCES).flatMap(({ folder, titles }) =>
    titles.map((_, i) => frameUrl(folder, i)),
  )
  return [...videos, ...frames]
}

// Where the picture itself is drawn: the image box can be larger than the
// picture (object-fit: contain), so work it out from the picture's
// proportions. Relative to the image's parent, in px. Leaves out the
// fade-in's slide (transform), so the result is where the image comes to rest.
function pictureRect(img) {
  const rect = img.getBoundingClientRect()
  const slide = new DOMMatrixReadOnly(getComputedStyle(img).transform)
  const box = {
    left: rect.left - slide.m41,
    top: rect.top - slide.m42,
    width: rect.width,
    height: rect.height,
  }
  const parent = img.offsetParent.getBoundingClientRect()
  const ratio = img.naturalWidth / img.naturalHeight || 1
  const width = Math.min(box.width, box.height * ratio)
  const height = width / ratio
  return {
    left: box.left - parent.left + (box.width - width) / 2,
    width,
    bottom: box.top - parent.top + (box.height + height) / 2,
  }
}

function FrameSequence({ id, sequence, onClick, swipe }) {
  const { folder, frameMs, titles, titleInset = 0 } = sequence
  const img = useRef()
  const [index, setIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const [pos, setPos] = useState(null)

  // Load every frame first, so none flickers in while playing
  useEffect(() => {
    let cancelled = false
    Promise.all(
      titles.map(
        (_, i) =>
          new Promise((resolve) => {
            const image = new Image()
            image.onload = image.onerror = resolve
            image.src = frameUrl(folder, i)
          }),
      ),
    ).then(() => !cancelled && setReady(true))
    return () => {
      cancelled = true
    }
  }, [folder, titles])

  // Next frame every frameMs, from the first again after the last
  useEffect(() => {
    if (!ready) return
    const id = setInterval(
      () => setIndex((i) => (i + 1) % titles.length),
      frameMs,
    )
    return () => clearInterval(id)
  }, [ready, frameMs, titles.length])

  // Title under the picture, from titleInset; again when the window changes size
  useEffect(() => {
    const place = () => img.current && setPos(pictureRect(img.current))
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [])

  return (
    <>
      <img
        ref={img}
        // expertise-<id>: lets styles.css size one sequence on its own
        className={`expertise-image expertise-${id}`}
        src={frameUrl(folder, index)}
        alt=""
        draggable={false}
        onClick={onClick}
        {...swipe}
        onLoad={() => setPos(pictureRect(img.current))}
      />
      {pos && (
        <p
          className="expertise-frame-title"
          style={{
            left: pos.left + pos.width * titleInset,
            top: pos.bottom,
          }}
        >
          <span className="expertise-frame-count">
            {pad(index + 1)} / {pad(titles.length)}
          </span>
          {titles[index]}
        </p>
      )}
    </>
  )
}

export function ExpertiseImage({ selectedExpertise, onClick, onPrev, onNext }) {
  const swipe = useSwipe(onPrev, onNext)
  const sequence = FRAME_SEQUENCES[selectedExpertise]
  if (sequence) {
    return (
      <FrameSequence
        key={selectedExpertise} // starts at the first frame on every visit
        id={selectedExpertise}
        sequence={sequence}
        onClick={onClick}
        swipe={swipe}
      />
    )
  }

  const video = SCREEN_VIDEOS[selectedExpertise]
  if (video) {
    return (
      <video
        key={video.src} // re-mounts on every change so the fade-in replays
        // expertise-<id>: lets styles.css size one video on its own
        className={[
          'expertise-image',
          `expertise-${selectedExpertise}`,
          video.blend && 'expertise-video-blend',
        ]
          .filter(Boolean)
          .join(' ')}
        src={video.src}
        autoPlay
        loop
        muted
        playsInline // iPhone: play in the page, not full screen
        preload="auto"
        disablePictureInPicture
        // Plays on its own like a GIF only while muted. React sets `muted`
        // as a property, which iPhone Safari does not always see in time, so
        // set it again here and start playing.
        ref={(el) => {
          if (!el) return
          el.muted = true
          el.play?.().catch(() => {})
        }}
        onClick={onClick}
        {...swipe}
      />
    )
  }

  const url = SCREEN_IMAGES[selectedExpertise] ?? DEFAULT_IMAGE
  return (
    <img
      key={url} // re-mounts on every change so the fade-in replays
      className="expertise-image"
      src={url}
      alt=""
      draggable={false}
      onClick={onClick}
      {...swipe}
    />
  )
}

// ── Scene ─────────────────────────────────────────────────────────────────────
export default function ExpertiseScene({ selectedExpertise, onLaptopClick }) {
  const screenUrl = SCREEN_IMAGES[selectedExpertise] ?? DEFAULT_IMAGE
  const light = useRef()

  // The point light follows the mouse, as in the other scenes
  useFrame((state) => {
    light.current.position.x = state.mouse.x * 20
    light.current.position.y = state.mouse.y * 20
  })

  return (
    <>
      <PerspectiveCamera
        makeDefault
        position={[14, 0.3, 13.5]}
        fov={20}
        onUpdate={(cam) => cam.lookAt(0, -0.5, -0.4)}
      />

      <ambientLight intensity={0.5} />
      <pointLight ref={light} position-z={-15} intensity={1} color="#F8C069" />

      <Suspense fallback={null}>
        {/* Laptop with the image on its screen. To bring it back, uncomment
            these lines and the preload above, and remove <ExpertiseImage>
            from App.js. */}
        {/* <Laptop screenUrl={screenUrl} onClick={onLaptopClick} /> */}
        {/* <ContactShadows position-y={-1.4} opacity={0.4} scale={5} blur={2.4} /> */}

        <Environment preset="warehouse" />
      </Suspense>
    </>
  )
}
