import React, { useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { a } from '@react-spring/three'

const MODEL_SCALE = 0.3
const EDGE_THRESHOLD = 20 // degrees between faces before an edge line is drawn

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

// One shared surface and line material per group, for every model
const MATERIALS = Object.fromEntries(
  Object.entries(LOOKS).map(([kind, look]) => [
    kind,
    {
      surface: new THREE.MeshStandardMaterial(look.material),
      lines: new THREE.LineBasicMaterial({ ...look.edges, transparent: true }),
    },
  ]),
)

// Merge a list of meshes' geometries into one. Models.glb holds thousands of
// small pieces; drawing each separately (and outlining each) made the Work
// page slow to open. Like before, the pieces' own transforms are not applied.
function mergeMeshes(meshes) {
  if (meshes.length === 0) return null
  // mergeGeometries needs the same attributes everywhere, and either all
  // indexed or none: keep position and normal, and drop the index if mixed
  const allIndexed = meshes.every((m) => m.geometry.index)
  const parts = meshes.map((m) => {
    let g = new THREE.BufferGeometry()
    g.setAttribute('position', m.geometry.getAttribute('position'))
    if (m.geometry.getAttribute('normal')) {
      g.setAttribute('normal', m.geometry.getAttribute('normal'))
    }
    if (allIndexed) g.setIndex(m.geometry.index)
    else if (m.geometry.index) g = g.toNonIndexed()
    if (!g.getAttribute('normal')) g.computeVertexNormals()
    return g
  })
  const merged = mergeGeometries(parts, false)
  parts.forEach((g) => g.dispose())
  return merged
}

// Merged surfaces and their edge lines, per material group. Cached per model,
// so opening the Work page again does not redo the work.
const builtCache = new WeakMap()
function buildModel(group) {
  if (builtCache.has(group)) return builtCache.get(group)
  const { concreteMeshes, steelMeshes, timberMeshes } = collectMeshes(group)
  const parts = []
  for (const [kind, meshes] of [
    ['concrete', concreteMeshes],
    ['steel', steelMeshes],
    ['timber', timberMeshes],
  ]) {
    if (meshes.length === 0) continue
    const surface = mergeMeshes(meshes)
    if (!surface) {
      console.warn(`Could not merge the ${kind} parts of "${group.name}"`)
      continue
    }
    parts.push({ kind, surface, edges: new THREE.EdgesGeometry(surface, EDGE_THRESHOLD) })
  }
  builtCache.set(group, parts)
  return parts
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
  const { allMeshes } = useMemo(() => collectMeshes(group), [group])
  const parts = useMemo(() => buildModel(group), [group])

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
      {parts.map((p) => (
        <group key={p.kind}>
          <mesh
            geometry={p.surface}
            material={MATERIALS[p.kind].surface}
            castShadow
            receiveShadow
          />
          <lineSegments geometry={p.edges} material={MATERIALS[p.kind].lines} />
        </group>
      ))}

      {/* Invisible bounding box — captures clicks */}
      <mesh
        position={[bboxCenter.x, bboxCenter.y, bboxCenter.z]}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <boxGeometry args={[bboxSize.x, bboxSize.y, bboxSize.z]} />
        {/* visible={false}: not drawn (also not into the ground shadow), still clickable */}
        <meshBasicMaterial visible={false} />
      </mesh>
    </a.group>
  )
}
