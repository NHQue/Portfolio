

import React, { useMemo, useState } from 'react'
import * as THREE from 'three'
import { a } from '@react-spring/three'
import { MeshDistortMaterial } from '@react-three/drei'


const AnimatedMaterial = a(MeshDistortMaterial)

const NO_ROTATION = [0, 0, 0]

export default function Sculpture({
  group,
  scale = 1,
  color,
  coat = 1,
  env = 1,
  // Turns the model itself, e.g. [-Math.PI / 2, 0, 0] for a Z-up export
  modelRotation = NO_ROTATION,
  // true: centre the model on the origin and scale it to FIT_SIZE (Gerberette).
  // false: keep it as modelled, standing on the floor at y = -1 (RichardsLab)
  fitToView = false,
  onPointerOver,
  onPointerOut,
  onPointerDown,
  onPointerUp,
}) {

  // Materials (memoized)
  const materials = useMemo(
    () => ({
      cup: new THREE.MeshStandardMaterial({ color: '#ffefef' }),
    }),
    []
  )

  // Collect meshes once
  const meshes = useMemo(() => {
    const collected = []
    // console.log(group)
    group.traverse((child) => {
      if (child.isMesh) {
        collected.push(child)
        // child.castShadow = true;
        // child.receiveShadow = true;
      }
    })
    return collected
  }, [group])

  // With fitToView: centred on the origin, its largest side FIT_SIZE units long
  // (the size RichardsLab was modelled at)
  const FIT_SIZE = 5
  const { fit, offset } = useMemo(() => {
    if (!fitToView) return { fit: 1, offset: [0, 0, 0] }
    const box = new THREE.Box3()
    meshes.forEach((mesh) => {
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
      box.union(mesh.geometry.boundingBox)
    })
    // Measure the model as it stands after modelRotation
    box.applyMatrix4(
      new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...modelRotation)),
    )
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const maxSide = Math.max(size.x, size.y, size.z) || 1
    return {
      fit: FIT_SIZE / maxSide,
      offset: [-center.x, -center.y, -center.z],
    }
  }, [meshes, modelRotation, fitToView])



const getMaterial = (mesh) => {
  const mat = materials.cup.clone()
  if (color) mat.color = new THREE.Color(color.get ? color.get() : color)
  return mat
}

  return (
    <a.group
        // position={group.position}
        // move position -1 in y axis to center (fitToView already centres it)
        position={[
          group.position.x,
          group.position.y - (fitToView ? 0 : 1),
          group.position.z,
        ]}

        rotation={group.rotation}
        scale={.3} // passed from Scene
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        >
      <group scale={fit}>
        <group position={offset}>
          <group rotation={modelRotation}>
          {meshes.map((mesh) => (
            <mesh
              key={mesh.uuid}
              geometry={mesh.geometry}
              castShadow
              receiveShadow
            >
              <AnimatedMaterial
                color={color}
                envMapIntensity={env}
                clearcoat={coat}
                clearcoatRoughness={0}
                metalness={0.1}
                distort={0.1}
              />
            </mesh>
          ))}
          </group>
        </group>
      </group>
    </a.group>
   
  )
}
