import React, { useMemo } from 'react'
import * as THREE from 'three'
import { Edges } from '@react-three/drei'
import { a } from '@react-spring/three'

const MODEL_SCALE = 0.3

// Look of each material group: surface and edge lines
const LOOKS = {
  concrete: {
    material: { color: '#adadac', roughness: 0.6, metalness: 0.05 },
    edges: { color: '#4a4a48', opacity: 0.45 },
  },
  steel: {
    material: { color: '#0609ca', roughness: 0.4, metalness: 0.8 },
    edges: { color: '#02035a', opacity: 0.6 },
  },
  timber: {
    material: { color: '#e9cc95', roughness: 0.7, metalness: 0.0 },
    edges: { color: '#7a5a2a', opacity: 0.45 },
  },
}

// Sort a GLB model's meshes by material, from the name of their top-level
// parent inside the group (…concrete…, …steel…, …timber…).
function collectMeshes(group) {
  const concreteMeshes = []
  const steelMeshes = []
  const timberMeshes = []
  const allMeshes = []

  group.traverse((child) => {
    if (!child.isMesh) return
    allMeshes.push(child)

    // Walk up to find the highest parent still within the group
    let top = child
    while (top.parent && top.parent !== group) {
      top = top.parent
    }
    const topName = top.name.toLowerCase()

    if (topName.includes('concrete')) concreteMeshes.push(child)
    else if (topName.includes('steel')) steelMeshes.push(child)
    else if (topName.includes('timber')) timberMeshes.push(child)
  })

  return { concreteMeshes, steelMeshes, timberMeshes, allMeshes }
}

// Bounding box of what <Model> draws, in the coordinates of its parent.
// Computed from the geometry with the same transform <Model> applies, so it
// does not depend on the scene graph having been rendered yet.
export function modelBounds(group) {
  const { concreteMeshes, steelMeshes, timberMeshes } = collectMeshes(group)
  const matrix = new THREE.Matrix4().compose(
    new THREE.Vector3(group.position.x, group.position.y - 1, group.position.z),
    new THREE.Quaternion().setFromEuler(group.rotation),
    new THREE.Vector3(MODEL_SCALE, MODEL_SCALE, MODEL_SCALE),
  )
  const box = new THREE.Box3()
  for (const mesh of [...concreteMeshes, ...steelMeshes, ...timberMeshes]) {
    // Always recompute: the box the GLTF loader stores on these
    // Draco-compressed geometries does not match their actual vertices.
    mesh.geometry.computeBoundingBox()
    box.union(mesh.geometry.boundingBox.clone().applyMatrix4(matrix))
  }
  return box
}

export default function Model({ group, onPointerDown, onPointerUp }) {
  const { concreteMeshes, steelMeshes, timberMeshes, allMeshes } = useMemo(
    () => collectMeshes(group),
    [group],
  )

  // Every drawn part with its material group
  const pieces = useMemo(
    () => [
      ...concreteMeshes.map((mesh) => ({ mesh, kind: 'concrete' })),
      ...steelMeshes.map((mesh) => ({ mesh, kind: 'steel' })),
      ...timberMeshes.map((mesh) => ({ mesh, kind: 'timber' })),
    ],
    [concreteMeshes, steelMeshes, timberMeshes],
  )

  const { bboxSize, bboxCenter } = useMemo(() => {
    const box = new THREE.Box3()
    allMeshes.forEach((mesh) => box.union(new THREE.Box3().setFromObject(mesh)))
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)
    return { bboxSize: size, bboxCenter: center }
  }, [allMeshes])

  return (
    <a.group
      position={[group.position.x, group.position.y - 1, group.position.z]}
      rotation={group.rotation}
      scale={MODEL_SCALE}
    >
      {pieces.map((p) => {
        const look = LOOKS[p.kind]
        return (
          <mesh
            key={p.mesh.uuid}
            geometry={p.mesh.geometry}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial {...look.material} />
            <Edges threshold={20} transparent {...look.edges} />
          </mesh>
        )
      })}

      {/* Invisible bounding box — captures clicks */}
      <mesh
        position={[bboxCenter.x, bboxCenter.y, bboxCenter.z]}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <boxGeometry args={[bboxSize.x, bboxSize.y, bboxSize.z]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </a.group>
  )
}
