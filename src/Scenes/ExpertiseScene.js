import React, { useRef, Suspense } from 'react'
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
  structural: '/pictures/structural.png',
  parametric: '/pictures/parametric.gif',
  data_visualization: '/pictures/data_visualization.gif',
  coding: '/pictures/coding.png',
}
const DEFAULT_IMAGE = SCREEN_IMAGES.structural

const CLICK_TOLERANCE = 5 // px the pointer may move and still count as a click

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
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < CLICK_TOLERANCE) {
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
export function ExpertiseImage({ selectedExpertise, onClick }) {
  const url = SCREEN_IMAGES[selectedExpertise] ?? DEFAULT_IMAGE
  return (
    <img
      key={url} // re-mounts on every change so the fade-in replays
      className="expertise-image"
      src={url}
      alt=""
      draggable={false}
      onClick={onClick}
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
