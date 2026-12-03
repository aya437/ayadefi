// A door is a synapse: two surfaces that almost touch, a 40 cm gap of darkness at the threshold.
// open(): a spark reaches the edge, a cloud of small warm grains crosses the gap, then the leaves swing open.
// refuse(): the spark slows, turns grey and goes out before the gap. Always played, never skipped.
import { useFrame } from '@react-three/fiber'
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { surface } from '../surface'

export interface SynapseHandle {
  open(): Promise<void>
  refuse(): Promise<void>
  close(): void
}

const grainVertex = /* glsl */ `
attribute vec3 aSeed; uniform float uT; uniform float uGap; uniform float uSize; varying float vA;
void main(){
  // each grain leaves the near edge, drifts across the gap (z), spreading a little, and fades on the far side
  float t = clamp((uT - aSeed.x * 0.35) / 0.65, 0.0, 1.0);
  vec3 p = vec3((aSeed.y - 0.5) * 1.6, 0.04 + aSeed.z * 2.4, uGap * 0.5 - t * uGap);
  p.x += sin(t * 6.0 + aSeed.z * 20.0) * 0.06;
  p.y += sin(t * 4.0 + aSeed.y * 13.0) * 0.05;
  vA = sin(t * 3.14159) * step(0.001, t) * step(t, 0.999);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * (2.0 + aSeed.z * 2.0) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`
const grainFragment = /* glsl */ `
varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float a = vA * (1.0 - d * 2.0);
  gl_FragColor = vec4(vec3(1.0, 0.62, 0.25) * 3.0 * a, a);
}`

export const Synapse = forwardRef<SynapseHandle, { width?: number; height?: number; gap?: number; position?: [number, number, number]; rotation?: number; leaf?: 'walnut' | 'brass' | 'plaster' | 'felt' }>(function Synapse(
  { width = 2.2, height = 3.4, gap = 0.4, position = [0, 0, 0], rotation = 0, leaf = 'walnut' },
  ref,
) {
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const spark = useRef<THREE.Mesh>(null)
  const state = useRef({ mode: 'idle' as 'idle' | 'spark' | 'grains' | 'opening' | 'open' | 'refuse', t: 0, done: null as null | (() => void), openAmount: 0 })
  const grains = useMemo(() => {
    const n = 140
    const seed = new Float32Array(n * 3)
    for (let i = 0; i < n * 3; i++) seed[i] = Math.random()
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3)
    const m = new THREE.ShaderMaterial({
      vertexShader: grainVertex,
      fragmentShader: grainFragment,
      uniforms: { uT: { value: 0 }, uGap: { value: gap }, uSize: { value: 18 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    return { g, m }
  }, [gap])
  const sparkMat = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.8, 0.5).multiplyScalar(6), toneMapped: false, transparent: true }), [])

  useImperativeHandle(ref, () => ({
    open: () => new Promise<void>((done) => Object.assign(state.current, { mode: 'spark', t: 0, done })),
    refuse: () => new Promise<void>((done) => Object.assign(state.current, { mode: 'refuse', t: 0, done })),
    close: () => Object.assign(state.current, { mode: 'idle', t: 0, openAmount: 0 }),
  }))

  useFrame((_, dt) => {
    const s = state.current
    s.t += Math.min(dt, 0.1)
    const sp = spark.current
    if (sp) sp.visible = s.mode === 'spark' || s.mode === 'refuse'
    if (s.mode === 'spark' && sp) {
      // the spark runs up the near frame to the edge of the gap in 0.5 s
      const k = Math.min(1, s.t / 0.5)
      sp.position.set(-width / 2 - 0.05, 0.1 + k * 1.1, gap / 2 + 0.02)
      sparkMat.color.setRGB(1, 0.8, 0.5).multiplyScalar(6)
      if (k >= 1) Object.assign(s, { mode: 'grains', t: 0 })
    } else if (s.mode === 'grains') {
      grains.m.uniforms.uT.value = Math.min(1.2, s.t / 1.1)
      if (s.t > 1.0) Object.assign(s, { mode: 'opening', t: 0 })
    } else if (s.mode === 'opening') {
      grains.m.uniforms.uT.value = Math.min(1.2, 0.9 + s.t)
      const k = Math.min(1, s.t / 1.6)
      s.openAmount = k * k * (3 - 2 * k)
      if (k >= 1) {
        s.mode = 'open'
        s.done?.()
      }
    } else if (s.mode === 'refuse' && sp) {
      // it slows, turns grey, goes out before the gap
      const k = Math.min(1, s.t / 1.4)
      sp.position.set(-width / 2 - 0.05, 0.1 + (1 - (1 - k) * (1 - k)) * 0.8, gap / 2 + 0.02)
      sparkMat.color.setRGB(1, 0.8, 0.5).lerp(new THREE.Color(0.5, 0.55, 0.62), k).multiplyScalar(6 * (1 - k))
      if (k >= 1) {
        s.mode = 'idle'
        s.done?.()
      }
    }
    if (left.current) left.current.rotation.y = -s.openAmount * 1.25
    if (right.current) right.current.rotation.y = s.openAmount * 1.25
  })

  const leafMat = surface(leaf)
  const frame = surface('plaster', { tint: '#d8cfbf' })
  const w = width / 2
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* the near surface: the frame and its threshold, then 40 cm of dark, then the far threshold and the leaves */}
      <mesh position={[0, 0.01, gap / 2 + 0.25]} rotation={[-Math.PI / 2, 0, 0]} material={surface('brass')}>
        <planeGeometry args={[width + 0.3, 0.5]} />
      </mesh>
      <mesh position={[0, -0.6, 0]} >
        <boxGeometry args={[width + 0.3, 1.2, gap]} />
        <meshBasicMaterial color="#000000" side={THREE.BackSide} />
      </mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * (w + 0.18), height / 2, -gap / 2 - 0.1]} material={frame} castShadow>
          <boxGeometry args={[0.36, height + 0.2, 0.5]} />
        </mesh>
      ))}
      <mesh position={[0, height + 0.25, -gap / 2 - 0.1]} material={frame}>
        <boxGeometry args={[width + 0.72, 0.5, 0.5]} />
      </mesh>
      <group ref={left} position={[-w, 0, -gap / 2 - 0.08]}>
        <mesh position={[w / 2, height / 2, 0]} material={leafMat} castShadow>
          <boxGeometry args={[w - 0.01, height, 0.07]} />
        </mesh>
      </group>
      <group ref={right} position={[w, 0, -gap / 2 - 0.08]}>
        <mesh position={[-w / 2, height / 2, 0]} material={leafMat} castShadow>
          <boxGeometry args={[w - 0.01, height, 0.07]} />
        </mesh>
      </group>
      <mesh ref={spark} material={sparkMat} visible={false}>
        <sphereGeometry args={[0.03, 10, 8]} />
      </mesh>
      <points geometry={grains.g} material={grains.m} frustumCulled={false} />
    </group>
  )
})
