import * as THREE from 'three'
// GERBERETTE: to bring the Gerberette and its settings panel back, uncomment
// everything marked GERBERETTE here and in App.js (the <Leva> panel), and
// remove the lines marked RICHARDSLAB.
import React, { Suspense, useEffect, useState, useRef } from 'react'
// GERBERETTE: import { useMemo } from 'react'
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
// GERBERETTE: import { useControls, button } from 'leva'
import Sculpture from '../Models/Sculpture'

// React-spring animates native elements, in this case <mesh/> etc,
// but it can also handle 3rd–party objs, just wrap them in "a".
const AnimatedMaterial = a(MeshDistortMaterial)

// The orange dot cursor, defined in styles.css
const GOLD_CURSOR = 'var(--cursor-dot)'

// GERBERETTE (start)
// // Starting view of the Home model, also the defaults of the "Home view" panel
// // (shown only in dev, see <Leva> in App.js). Angles in degrees: "around" turns
// // the camera round the vertical axis, "above" raises it, "spin" turns the model.
// // x, y, z move the model (and its shadow) away from the centre of the scene.
// const HOME_VIEW = {
//   around: 28, above: 16, distance: 2.08, fov: 75, spin: 0, x: 0, y: 0, z: 0,
// }
//
// const toRad = THREE.MathUtils.degToRad
// const round2 = (n) => Math.round(n * 100) / 100
// GERBERETTE (end)

// Inside the <Suspense> with the model: mounts only once everything there has
// loaded, and tells App.js so it can take the loading hint away
function Ready({ onChange }) {
  useEffect(() => {
    onChange?.(true)
    return () => onChange?.(false)
  }, [onChange])
  return null
}

export default function Scene({ setBg, onReadyChange }) {
  // Where the pointer went down, to tell a click from an orbit drag
  const downAt = useRef(null)
  const sphere = useRef()
  const light = useRef()
  const [mode, setMode] = useState(false)
  const [down, setDown] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState(false) // orange after a click

  const { scene } = useGLTF('/GLTFs/RichardsLab.glb') // RICHARDSLAB
  const sculptureGroup = scene.getObjectByName('Model') // RICHARDSLAB
  // GERBERETTE: const { scene } = useGLTF('/GLTFs/Gerberette.glb')
  // GERBERETTE: const sculptureGroup = scene.getObjectByName('Gerberette')

  const prevCamPos = useRef(new THREE.Vector3())

  // GERBERETTE (start)
  // // Panel to set the view by hand; "Copy values" puts the current settings on
  // // the clipboard, ready to paste into HOME_VIEW above
  // const viewRef = useRef(HOME_VIEW)
  // const view = useControls('Home view', {
  //   around: { value: HOME_VIEW.around, min: -180, max: 180, step: 1, label: 'around °' },
  //   above: { value: HOME_VIEW.above, min: -60, max: 85, step: 1, label: 'above °' },
  //   distance: { value: HOME_VIEW.distance, min: 0.5, max: 6, step: 0.01, label: 'distance' },
  //   fov: { value: HOME_VIEW.fov, min: 20, max: 110, step: 1, label: 'fov' },
  //   spin: { value: HOME_VIEW.spin, min: -180, max: 180, step: 1, label: 'model spin °' },
  //   x: { value: HOME_VIEW.x, min: -3, max: 3, step: 0.01, label: 'model x' },
  //   y: { value: HOME_VIEW.y, min: -3, max: 3, step: 0.01, label: 'model y' },
  //   z: { value: HOME_VIEW.z, min: -3, max: 3, step: 0.01, label: 'model z' },
  //   'Copy values': button(() => {
  //     const text = `const HOME_VIEW = ${JSON.stringify(viewRef.current)
  //       .replace(/"/g, '')
  //       .replace(/,/g, ', ')
  //       .replace(/:/g, ': ')
  //       .replace(/^\{/, '{ ')
  //       .replace(/\}$/, ' }')}`
  //     navigator.clipboard?.writeText(text)
  //     console.log(text)
  //   }),
  // })
  // viewRef.current = {
  //   around: view.around,
  //   above: view.above,
  //   distance: round2(view.distance),
  //   fov: view.fov,
  //   spin: view.spin,
  //   x: round2(view.x),
  //   y: round2(view.y),
  //   z: round2(view.z),
  // }
  // const modelRotation = useMemo(() => [0, toRad(view.spin), 0], [view.spin])
  // const cameraPosition = [
  //   view.distance * Math.cos(toRad(view.above)) * Math.sin(toRad(view.around)),
  //   view.distance * Math.sin(toRad(view.above)),
  //   view.distance * Math.cos(toRad(view.above)) * Math.cos(toRad(view.around)),
  // ]
  // GERBERETTE (end)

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

      <PerspectiveCamera
        makeDefault
        position={[-2, -0.8, 1.9]} // RICHARDSLAB
        fov={75} // RICHARDSLAB
        // GERBERETTE: position={cameraPosition}
        // GERBERETTE: fov={view.fov}
      >
        <a.ambientLight intensity={ambient} />
        <a.pointLight
          ref={light}
          position-z={-15}
          intensity={env}
          color="#F8C069"
        />
      </PerspectiveCamera>
      <Suspense fallback={null}>
        {/* Model and its shadow, moved together by the panel's x, y, z */}
        <group
          // GERBERETTE: position={[view.x, view.y, view.z]}
        >
        <Sculpture
          group={sculptureGroup}
          // GERBERETTE: fitToView
          // GERBERETTE: modelRotation={modelRotation}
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
        <ContactShadows
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, -0.99, 0]} // RICHARDSLAB
          // just under the model's base: it is 1.5 tall and centred on 0
          // GERBERETTE: position={[0, -0.76, 0]}
          opacity={mode ? 0.8 : 0.4}
          blur={2.5}
          far={1.6}
        />
        </group>
        <Environment preset="warehouse" />
        <Ready onChange={onReadyChange} />
      </Suspense>
    </>
  )
}
