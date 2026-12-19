import * as THREE from 'three'
import React, { Suspense, useEffect, useState, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  PerspectiveCamera,
  Environment,
  MeshDistortMaterial,
  ContactShadows,
  useGLTF,
} from '@react-three/drei'
import { useSpring } from '@react-spring/core'
import { a } from '@react-spring/three'
import Sculpture from '../Models/Sculpture'

// React-spring animates native elements, in this case <mesh/> etc,
// but it can also handle 3rd–party objs, just wrap them in "a".
const AnimatedMaterial = a(MeshDistortMaterial)

// The orange dot cursor, defined in styles.css
const GOLD_CURSOR = 'var(--cursor-dot)'

export default function Scene({ setBg }) {
  // Where the pointer went down, to tell a click from an orbit drag
  const downAt = useRef(null)
  const sphere = useRef()
  const light = useRef()
  const [mode, setMode] = useState(false)
  const [down, setDown] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState(false) // orange after a click

  const { scene } = useGLTF('/GLTFs/RichardsLab.glb')
  const sculptureGroup = scene.getObjectByName('Model')

  const prevCamPos = useRef(new THREE.Vector3())

  // Change cursor on hovered state; restore the gold cursor on unmount so it
  // never stays hidden after leaving the scene
  useEffect(() => {
    document.body.style.cursor = hovered ? 'none' : GOLD_CURSOR
    return () => {
      document.body.style.cursor = GOLD_CURSOR
    }
  }, [hovered])

  // Make the bubble float and follow the mouse
  // This is frame-based animation, useFrame subscribes the component to the render-loop
  useFrame((state) => {
    light.current.position.x = state.mouse.x * 20
    light.current.position.y = state.mouse.y * 20
    if (sphere.current) {
      sphere.current.position.x = THREE.MathUtils.lerp(
        sphere.current.position.x,
        hovered ? state.mouse.x / 2 : 0,
        0.2,
      )
      sphere.current.position.y = THREE.MathUtils.lerp(
        sphere.current.position.y,
        Math.sin(state.clock.elapsedTime / 1.5) / 6 +
          (hovered ? state.mouse.y / 2 : 0),
        0.2,
      )
    }

    // // Log camera position when it changes
    // const cam = state.camera
    // if (
    //   prevCamPos.current.x !== cam.position.x ||
    //   prevCamPos.current.y !== cam.position.y ||
    //   prevCamPos.current.z !== cam.position.z
    // ) {
    //   console.log('Camera position:', cam.position.clone())
    //   prevCamPos.current = cam.position.clone()
    // }
  })

  // Springs for color and overall looks, this is state-driven animation
  // React-spring is physics based and turns static props into animated values
  const [{ wobble, coat, color, ambient, env }] = useSpring(
    {
      wobble: down ? 1.2 : hovered ? 1.05 : 1,
      coat: mode && !hovered ? 0.04 : 1,
      ambient: mode && !hovered ? 1.5 : 0.5,
      env: mode && !hovered ? 0.4 : 1,
      color: hovered || active ? '#E8B059' : mode ? '#202020' : 'white',
      config: (n) =>
        n === 'wobble' && hovered && { mass: 2, tension: 1000, friction: 10 },
    },
    [mode, hovered, down, active],
  )

  return (
    <>
      {/* _Vector3 {x: -2.0473753843698907, y: -0.8592460943746503, z: 1.92761811243313} */}

      <PerspectiveCamera makeDefault position={[-2, -0.8, 1.9]} fov={75}>
        <a.ambientLight intensity={ambient} />
        <a.pointLight
          ref={light}
          position-z={-15}
          intensity={env}
          color="#F8C069"
        />
      </PerspectiveCamera>
      <Suspense fallback={null}>
        <Sculpture
          group={sculptureGroup}
          scale={wobble}
          color={color}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onPointerDown={(e) => {
            setDown(true)
            downAt.current = { x: e.clientX, y: e.clientY }
          }}
          onPointerUp={(e) => {
            setDown(false)
            const start = downAt.current
            downAt.current = null
            if (!start) return
            // A click (not an orbit drag) colours it orange, another one
            // takes the colour off again. It no longer opens Work.
            const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y)
            if (moved < 5) setActive((a) => !a)
          }}
        />
        <Environment preset="warehouse" />
        <ContactShadows
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, -0.99, 0]}
          opacity={mode ? 0.8 : 0.4}
          blur={2.5}
          far={1.6}
        />
      </Suspense>
    </>
  )
}
