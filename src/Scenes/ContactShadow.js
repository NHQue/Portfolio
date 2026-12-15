import React, { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { HorizontalBlurShader } from 'three/examples/jsm/shaders/HorizontalBlurShader.js'
import { VerticalBlurShader } from 'three/examples/jsm/shaders/VerticalBlurShader.js'

// Shadow on the ground, like drei's <ContactShadows>, with three changes:
// - the blur works with any reach (far). drei blurs on a plane at the world
//   origin, which falls outside a short reach, and the blur then wipes the
//   shadow out: with our small models there was no shadow at all.
// - it sees surfaces from both sides, also single surfaces facing up.
// - shadow planes do not see each other, so layers can be stacked.
// - the model is always drawn over the shadow (see the plane below).

// Every shadow plane on screen, hidden while any of them renders its shadow
const planes = new Set()

export default function ContactShadow({
  position = [0, 0, 0],
  scale = 1,
  opacity = 1,
  blur = 1,
  far = 1,
  resolution = 512,
  color = '#000000',
}) {
  const scene = useThree((s) => s.scene)
  const gl = useThree((s) => s.gl)
  const plane = useRef()
  const camera = useRef()

  const res = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(resolution, resolution)
    const targetBlur = new THREE.WebGLRenderTarget(resolution, resolution)
    target.texture.generateMipmaps = targetBlur.texture.generateMipmaps = false

    const depth = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide })
    depth.depthTest = depth.depthWrite = false
    depth.onBeforeCompile = (shader) => {
      shader.uniforms.ucolor = { value: new THREE.Color(color) }
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform vec3 ucolor;\nvoid main() {')
        .replace(
          'vec4( vec3( 1.0 - fragCoordZ ), opacity );',
          'vec4( ucolor * fragCoordZ * 2.0, 1.0 - fragCoordZ );',
        )
    }

    const blurH = new THREE.ShaderMaterial(HorizontalBlurShader)
    const blurV = new THREE.ShaderMaterial(VerticalBlurShader)
    blurH.depthTest = blurV.depthTest = false
    blurH.side = blurV.side = THREE.DoubleSide
    // A flat 1 x 1 square, lying down; scaled to size where used
    const plane = new THREE.PlaneGeometry(1, 1).rotateX(Math.PI / 2)
    const blurPlane = new THREE.Mesh(plane)
    return { target, targetBlur, depth, blurH, blurV, blurPlane, plane }
  }, [resolution, color])

  useEffect(
    () => () => {
      res.target.dispose()
      res.targetBlur.dispose()
      res.depth.dispose()
      res.blurH.dispose()
      res.blurV.dispose()
      res.plane.dispose()
    },
    [res],
  )

  // Keep the shadow camera's box in step with size and reach
  useEffect(() => {
    const cam = camera.current
    cam.left = -scale / 2
    cam.right = scale / 2
    cam.top = scale / 2
    cam.bottom = -scale / 2
    cam.near = 0
    cam.far = far
    cam.updateProjectionMatrix()
    res.blurPlane.scale.set(scale, 1, scale)
  }, [scale, far, res])

  useEffect(() => {
    const p = plane.current
    planes.add(p)
    return () => planes.delete(p)
  }, [])

  const blurPass = (amount) => {
    const { target, targetBlur, blurH, blurV, blurPlane } = res
    // Inside the shadow camera's box: halfway up its reach
    camera.current.getWorldPosition(blurPlane.position)
    blurPlane.position.y += far / 2
    blurPlane.updateMatrixWorld()
    blurPlane.visible = true
    blurPlane.material = blurH
    blurH.uniforms.tDiffuse.value = target.texture
    blurH.uniforms.h.value = amount / 256
    gl.setRenderTarget(targetBlur)
    gl.render(blurPlane, camera.current)
    blurPlane.material = blurV
    blurV.uniforms.tDiffuse.value = targetBlur.texture
    blurV.uniforms.v.value = amount / 256
    gl.setRenderTarget(target)
    gl.render(blurPlane, camera.current)
    blurPlane.visible = false
  }

  useFrame(() => {
    if (!camera.current) return
    const background = scene.background
    const override = scene.overrideMaterial
    const visible = [...planes].map((p) => p.visible)
    planes.forEach((p) => (p.visible = false))
    scene.background = null
    scene.overrideMaterial = res.depth
    gl.setRenderTarget(res.target)
    gl.clear()
    gl.render(scene, camera.current)
    blurPass(blur)
    blurPass(blur * 0.4)
    gl.setRenderTarget(null)
    ;[...planes].forEach((p, i) => (p.visible = visible[i]))
    scene.overrideMaterial = override
    scene.background = background
  })

  // As in drei: the camera looks up from the ground, the plane shows the result.
  // The plane is drawn before the model (renderOrder -1 among the solid
  // objects) and leaves no depth behind, so the model always covers it: when
  // the model is tipped and dips below the ground, the shadow does not darken
  // it with a straight line. Blended by hand (CustomBlending), as a solid
  // object would otherwise be drawn without see-through.
  return (
    <group position={position} rotation-x={Math.PI / 2}>
      <mesh
        ref={plane}
        geometry={res.plane}
        scale={[scale, -1, scale]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={-1}
      >
        <meshBasicMaterial
          transparent={false}
          blending={THREE.CustomBlending}
          blendSrc={THREE.SrcAlphaFactor}
          blendDst={THREE.OneMinusSrcAlphaFactor}
          blendEquation={THREE.AddEquation}
          map={res.target.texture}
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>
      <orthographicCamera ref={camera} args={[-0.5, 0.5, 0.5, -0.5, 0, 1]} />
    </group>
  )
}
