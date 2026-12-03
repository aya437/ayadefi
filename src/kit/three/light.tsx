// Light that looks photographed (DIRECTION §4): named cues (warm key, cold fill, exposure, fog) blended over
// time, a lamp pool, a light shaft, baked contact shadows. One real shadow light per space at most.
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { create } from 'zustand'

export interface Cue {
  /** warm key multiplier for every LampPool of the space */
  key: number
  keyColor: string
  /** cold fill (hemisphere) */
  fill: number
  fillColor: string
  exposure: number
  fog: string
  fogNear: number
  fogFar: number
}

const CUES: Record<string, Cue> = {
  night: { key: 1, keyColor: '#ffb95a', fill: 0.06, fillColor: '#5d7aa6', exposure: 1, fog: '#05080f', fogNear: 6, fogFar: 40 },
  axone: { key: 1, keyColor: '#ffb95a', fill: 0.025, fillColor: '#4a6690', exposure: 1.1, fog: '#020306', fogNear: 2, fogFar: 16 },
  dark: { key: 0.15, keyColor: '#ffb95a', fill: 0.01, fillColor: '#4a6690', exposure: 0.9, fog: '#000000', fogNear: 1, fogFar: 9 },
  exterior: { key: 1, keyColor: '#ffb95a', fill: 0.05, fillColor: '#4a5a80', exposure: 1.15, fog: '#05070c', fogNear: 40, fogFar: 170 },
  brain: { key: 1, keyColor: '#ffc27a', fill: 0.035, fillColor: '#5a6a90', exposure: 1.1, fog: '#030305', fogNear: 6, fogFar: 26 },
  kit: { key: 1, keyColor: '#ffc27a', fill: 0.05, fillColor: '#6a86b0', exposure: 1.05, fog: '#06090f', fogNear: 8, fogFar: 30 },
  hall: { key: 1, keyColor: '#ffb95a', fill: 0.08, fillColor: '#4d6290', exposure: 1.1, fog: '#040507', fogNear: 14, fogFar: 62 },
  'hall-grey': { key: 0.5, keyColor: '#c9c2b8', fill: 0.09, fillColor: '#6a6e78', exposure: 0.95, fog: '#0b0c0e', fogNear: 8, fogFar: 44 },
  dawn: { key: 1.3, keyColor: '#ffd2a0', fill: 0.4, fillColor: '#c9b6d8', exposure: 1.2, fog: '#5a4a5a', fogNear: 20, fogFar: 120 },
}

export function defineCue(name: string, cue: Partial<Cue>) {
  CUES[name] = { ...CUES.night, ...cue }
}

interface LightState {
  current: Cue
  from: Cue
  to: Cue
  t: number
  seconds: number
}
const lerpColor = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString()
const mix = (a: Cue, b: Cue, t: number): Cue => ({
  key: a.key + (b.key - a.key) * t,
  keyColor: lerpColor(a.keyColor, b.keyColor, t),
  fill: a.fill + (b.fill - a.fill) * t,
  fillColor: lerpColor(a.fillColor, b.fillColor, t),
  exposure: a.exposure + (b.exposure - a.exposure) * t,
  fog: lerpColor(a.fog, b.fog, t),
  fogNear: a.fogNear + (b.fogNear - a.fogNear) * t,
  fogFar: a.fogFar + (b.fogFar - a.fogFar) * t,
})

export const useLight = create<LightState>(() => ({ current: CUES.night, from: CUES.night, to: CUES.night, t: 1, seconds: 1 }))

/** Blend to a named cue over `seconds` (0 = cut). */
export function playCue(name: string, seconds = 1.6) {
  const to = CUES[name]
  if (!to) return
  const cur = useLight.getState().current
  useLight.setState({ from: cur, to, t: seconds > 0 ? 0 : 1, seconds: Math.max(0.001, seconds), current: seconds > 0 ? cur : to })
}

/** Read every frame by lamps: the current key multiplier. */
export const keyLevel = () => useLight.getState().current.key

/** Drives exposure, fog and the cold fill from the current cue. Mount once inside the canvas. */
export function CueDriver() {
  const { gl, scene } = useThree()
  const hemi = useRef<THREE.HemisphereLight>(null)
  const fog = useMemo(() => new THREE.Fog('#05080f', 6, 40), [])
  useFrame((_, dt) => {
    const s = useLight.getState()
    if (s.t < 1) {
      const t = Math.min(1, s.t + dt / s.seconds)
      const e = t * t * (3 - 2 * t)
      useLight.setState({ t, current: mix(s.from, s.to, e) })
    }
    const c = useLight.getState().current
    gl.toneMappingExposure = c.exposure
    fog.color.set(c.fog)
    fog.near = c.fogNear
    fog.far = c.fogFar
    scene.fog = fog
    if (hemi.current) {
      hemi.current.intensity = c.fill
      hemi.current.color.set(c.fillColor)
    }
  })
  return <hemisphereLight ref={hemi} args={['#5d7aa6', '#0a0a0c', 0.06]} />
}

// ---------- textures made in code ----------

const texCache = new Map<string, THREE.Texture>()
/** Soft radial falloff (no square edge, no visible ring). */
export function radialTexture(kind: 'pool' | 'blob' = 'pool', size = 128) {
  const k = `${kind}:${size}`
  let t = texCache.get(k)
  if (t) return t
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  const img = g.createImageData(size, size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const r = Math.min(1, Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / (size / 2))
      // smooth falloff reaching exactly 0 before the edge
      const v = kind === 'pool' ? Math.pow(Math.max(0, 1 - r * r), 2.2) : Math.pow(Math.max(0, 1 - r), 1.6)
      const i = (y * size + x) * 4
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255
      img.data[i + 3] = Math.round(v * 255)
    }
  g.putImageData(img, 0, 0)
  t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.NoColorSpace
  texCache.set(k, t)
  return t
}

type V3 = [number, number, number]

/** A pool of warm light on the floor: a soft spot + a cheap additive floor pool. */
export function LampPool({
  position,
  target,
  color = '#ffb95a',
  intensity = 30,
  angle = 0.5,
  penumbra = 0.85,
  radius = 1.6,
  castShadow = false,
  distance = 12,
}: {
  position: V3
  target: V3
  color?: string
  intensity?: number
  angle?: number
  penumbra?: number
  radius?: number
  castShadow?: boolean
  distance?: number
}) {
  const spot = useRef<THREE.SpotLight>(null)
  const pool = useRef<THREE.MeshBasicMaterial>(null)
  const tgt = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(...target)
    return o
  }, [target])
  useFrame(() => {
    const k = keyLevel()
    if (spot.current) spot.current.intensity = intensity * k
    if (pool.current) pool.current.opacity = 0.16 * k
  })
  return (
    <group>
      <primitive object={tgt} />
      <spotLight
        ref={spot}
        position={position}
        target={tgt}
        color={color}
        intensity={intensity}
        angle={angle}
        penumbra={penumbra}
        distance={distance}
        decay={2}
        castShadow={castShadow}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <mesh position={[target[0], target[1] + 0.004, target[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <planeGeometry args={[radius * 2, radius * 2]} />
        <meshBasicMaterial ref={pool} map={radialTexture('pool')} color={color} transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

const shaftVertex = /* glsl */ `
varying vec3 vPos; varying vec3 vN; varying vec3 vV; varying float vH;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vPos = wp.xyz; vH = uv.y;
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`
const shaftFragment = /* glsl */ `
uniform vec3 uColor; uniform float uStrength; uniform float uTime;
varying vec3 vPos; varying vec3 vN; varying vec3 vV; varying float vH;
float hash(vec3 p){ return fract(sin(dot(p, vec3(17.1, 113.3, 71.7))) * 43758.5453); }
float noise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z); }
void main(){
  float edge = pow(abs(dot(normalize(vN), vV)), 1.6);              // soft sides
  float ends = smoothstep(0.0, 0.25, vH) * smoothstep(1.0, 0.7, vH); // soft at both ends
  float dust = 0.65 + 0.35 * noise(vPos * 1.6 + vec3(0.0, -uTime * 0.12, uTime * 0.05));
  float a = edge * ends * dust * uStrength;
  gl_FragColor = vec4(uColor * a, a);
}`

/** A shaft of light (moonbeam, oculus): an open cone, additive, moving dust noise, soft at the ends. */
export function LightShaft({ from, to, radiusTop = 0.6, radiusBottom = 1.4, color = '#9fb8e0', strength = 0.18 }: { from: V3; to: V3; radiusTop?: number; radiusBottom?: number; color?: string; strength?: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: shaftVertex,
        fragmentShader: shaftFragment,
        uniforms: { uColor: { value: new THREE.Color(color) }, uStrength: { value: strength }, uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
    [color, strength],
  )
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const dir = b.clone().sub(a)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize())
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat: q, len: dir.length() }
  }, [from, to])
  useFrame((_, dt) => {
    mat.uniforms.uTime.value += dt
  })
  return (
    <mesh position={pos} quaternion={quat} material={mat} renderOrder={3}>
      {/* uv.y runs 0 at the bottom to 1 at the top of an open cylinder */}
      <cylinderGeometry args={[radiusTop, radiusBottom, len, 32, 1, true]} />
    </mesh>
  )
}

/** Baked contact shadow: a soft dark blob under an object. */
export function ContactShadow({ position, size = [1, 1], opacity = 0.55 }: { position: V3; size?: [number, number]; opacity?: number }) {
  return (
    <mesh position={[position[0], position[1] + 0.003, position[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[size[0] * 1.5, size[1] * 1.5]} />
      <meshBasicMaterial map={radialTexture('blob')} color="#000000" transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}

/**
 * Bake a cheap ambient occlusion into vertex colours: darker near the floor and on faces looking down.
 * floorY in local units. Materials read it with vertexColors: true.
 */
export function bakeAO(geo: THREE.BufferGeometry, { floorY = 0, reach = 0.9, strength = 0.55 } = {}) {
  const pos = geo.getAttribute('position')
  const nor = geo.getAttribute('normal')
  const col = new Float32Array(pos.count * 3)
  for (let i = 0; i < pos.count; i++) {
    const h = Math.max(0, pos.getY(i) - floorY)
    const near = 1 - Math.min(1, h / reach)
    const down = nor ? Math.max(0, -nor.getY(i)) : 0
    const v = 1 - strength * (near * near * 0.8 + down * 0.35)
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return geo
}
