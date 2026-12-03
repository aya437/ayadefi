// 3D museum parts. Every room, the map and the hall are assembled from these.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { colors } from '../tokens'
import {
  archFrameGeometry,
  archPanelGeometry,
  crescentGeometry,
  pedestalGeometry,
  postGeometry,
  roundedSlabGeometry,
  tubeGeometry,
  visitorGeometry,
} from './geometry'
import { amberMaterial, brassMaterial, darkMaterial, floorMaterial, glassMaterial, pearlMaterial, velvetMaterial } from './materials'
import { textTexture } from './textTexture'

type V3 = [number, number, number]
/** /?capture=first-frame: no movement at all */
const FROZEN = typeof location !== 'undefined' && location.search.includes('capture=first-frame')
interface Placed {
  position?: V3
  rotation?: V3
  scale?: number | V3
}
interface WithMemory {
  /** 0 = forgotten, 1 = alive */
  memory?: number
}

/** Pointed arch frame in pearl. */
export function Arch({ width = 2, height = 3.2, thick = 0.22, depth = 0.4, memory = 1, ...p }: Placed & WithMemory & { width?: number; height?: number; thick?: number; depth?: number }) {
  return <mesh {...p} geometry={archFrameGeometry(width, height, thick, depth)} material={pearlMaterial(memory)} castShadow receiveShadow />
}

export type DoorLook = 'open' | 'locked' | 'ajar' | 'shell'

/** A door: arch frame + a leaf that tells its state. Amber light means something to do. */
export function Door({ width = 1.6, height = 2.8, look = 'open', accent, memory = 1, children, ...p }: Placed & WithMemory & { width?: number; height?: number; look?: DoorLook; accent?: string; children?: ReactNode }) {
  const leaf = look === 'open' ? amberMaterial(0.55) : darkMaterial()
  return (
    <group {...p}>
      <Arch width={width} height={height} memory={memory} thick={0.18} depth={0.35} />
      <mesh geometry={archPanelGeometry(width, height)} material={leaf} position={[0, 0, -0.05]} />
      {look === 'ajar' && (
        <mesh position={[0, 0.03, 0.02]} material={amberMaterial(0.9)}>
          <planeGeometry args={[width * 0.9, 0.05]} />
        </mesh>
      )}
      {accent && look !== 'shell' && (
        <mesh position={[0, height + 0.32, 0.12]} material={amberMaterial(0.3)} scale={0.12}>
          <sphereGeometry args={[1, 12, 12]} />
        </mesh>
      )}
      {children}
    </group>
  )
}

/** The crescent: a thin waning moon of light. Phase 0..1 (1 = full). */
export function Crescent({ phase = 0.22, size = 1, glow = 1, color = colors.amber, ...p }: Placed & { phase?: number; size?: number; glow?: number; color?: string }) {
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.4 * glow, toneMapped: false }),
    [color, glow],
  )
  useEffect(() => () => mat.dispose(), [mat])
  return (
    <group {...p}>
      <mesh geometry={crescentGeometry(phase)} material={mat} scale={size} />
      {glow > 0 && <pointLight color={color} intensity={6 * glow * size} distance={6 * size} decay={2} />}
    </group>
  )
}

export function Pedestal({ memory = 1, height = 1, ...p }: Placed & WithMemory & { height?: number }) {
  return <mesh {...p} geometry={pedestalGeometry()} material={pearlMaterial(memory)} scale={[1, height, 1]} castShadow receiveShadow />
}

export function Bench({ memory = 1, ...p }: Placed & WithMemory) {
  return (
    <group {...p}>
      <mesh geometry={roundedSlabGeometry(1.8, 0.45, 0.12, 0.08)} material={pearlMaterial(memory)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.45, 0]} castShadow />
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} geometry={roundedSlabGeometry(0.12, 0.42, 0.38, 0.05)} material={pearlMaterial(memory)} position={[x, 0.21, 0]} castShadow />
      ))}
    </group>
  )
}

/** Glass case on a pedestal. Put the exhibit as children (it sits on top of the base). */
export function GlassCase({ memory = 1, size = [0.8, 0.8, 0.8] as V3, children, ...p }: Placed & WithMemory & { size?: V3; children?: ReactNode }) {
  return (
    <group {...p}>
      <Pedestal memory={memory} />
      <group position={[0, 1, 0]}>{children}</group>
      <mesh position={[0, 1 + size[1] / 2, 0]} material={glassMaterial(memory, 0.45)}>
        <boxGeometry args={size} />
      </mesh>
      <mesh position={[0, 1 + size[1] + 0.02, 0]} material={brassMaterial(memory)}>
        <boxGeometry args={[size[0] + 0.04, 0.04, size[2] + 0.04]} />
      </mesh>
    </group>
  )
}

/** Brass plaque with engraved text (canvas texture). */
export function Plaque({ title, text = '', width = 0.9, memory = 1, ...p }: Placed & WithMemory & { title: string; text?: string; width?: number }) {
  const h = width * 0.62
  const tex = useMemo(() => textTexture({ title, text, width: 512, height: Math.round(512 * 0.62) }), [title, text])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <group {...p}>
      <mesh geometry={roundedSlabGeometry(width, h, 0.02, 0.03)} material={brassMaterial(memory)} />
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[width * 0.94, h * 0.92]} />
        <meshStandardMaterial map={tex} transparent metalness={0.4} roughness={0.5} />
      </mesh>
    </group>
  )
}

/** Brass posts and sagging velvet ropes. `points` are the post positions on the floor. */
export function RopeBarrier({ points, memory = 1, color = colors.velvet }: WithMemory & { points: [number, number][]; color?: string }) {
  const key = points.map((q) => q.join(',')).join(';')
  const ropes = useMemo(() => {
    const out: THREE.TubeGeometry[] = []
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, az] = points[i]
      const [bx, bz] = points[i + 1]
      out.push(tubeGeometry(`rope:${key}:${i}`, [[ax, 0.92, az], [(ax + bx) / 2, 0.72, (az + bz) / 2], [bx, 0.92, bz]], 0.025, 16, 6))
    }
    return out
  }, [key, points])
  return (
    <group>
      <Instanced geometry={postGeometry()} material={brassMaterial(memory)} positions={points.map(([x, z]) => [x, 0, z])} />
      {ropes.map((g, i) => (
        <mesh key={i} geometry={g} material={velvetMaterial(color)} />
      ))}
    </group>
  )
}

/** Many copies of one geometry in a single draw call. */
export function Instanced({ geometry, material, positions, scales }: { geometry: THREE.BufferGeometry; material: THREE.Material; positions: V3[]; scales?: number[] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = new THREE.Matrix4()
    positions.forEach((pos, i) => {
      const s = scales?.[i] ?? 1
      m.compose(new THREE.Vector3(...pos), new THREE.Quaternion(), new THREE.Vector3(s, s, s))
      ref.current!.setMatrixAt(i, m)
    })
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.computeBoundingSphere()
  }, [positions, scales])
  return <instancedMesh ref={ref} args={[geometry, material, positions.length]} castShadow />
}

/** Picture-rail spotlight: a warm cone pointing at a target. */
export function Spotlight({ target = [0, 0, 0], intensity = 30, color = '#ffd9a8', angle = 0.45, ...p }: Placed & { target?: V3; intensity?: number; color?: string; angle?: number }) {
  const light = useRef<THREE.SpotLight>(null)
  const tgt = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    tgt.position.set(...target)
    tgt.updateMatrixWorld()
    if (light.current) light.current.target = tgt
  }, [target, tgt])
  return (
    <group {...p}>
      <spotLight ref={light} color={color} intensity={intensity} angle={angle} penumbra={0.8} distance={14} decay={1.6} />
      <mesh material={brassMaterial()} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.1, 0.18, 12]} />
      </mesh>
    </group>
  )
}

/** Dark floor. With `reflect`, a cheap mirrored copy is not used: the material does the soft reflection. */
export function Floor({ radius = 12, memory = 1, ...p }: Placed & WithMemory & { radius?: number }) {
  return (
    <mesh {...p} rotation={[-Math.PI / 2, 0, 0]} material={floorMaterial(memory)} receiveShadow>
      <circleGeometry args={[radius, 64]} />
    </mesh>
  )
}

/** Quiet visitor silhouette. */
export function Visitor({ memory = 1, ...p }: Placed & WithMemory) {
  return <mesh {...p} geometry={visitorGeometry()} material={darkMaterial()} castShadow userData={{ memory }} />
}

/** A portrait frame. `turned` = facing the wall (a clue). */
export function Portrait({ turned = true, memory = 1, width = 0.8, height = 1, ...p }: Placed & WithMemory & { turned?: boolean; width?: number; height?: number }) {
  return (
    <group {...p} rotation={[0, turned ? Math.PI : 0, 0]}>
      <mesh geometry={roundedSlabGeometry(width, height, 0.06, 0.04)} material={brassMaterial(memory)} />
      <mesh position={[0, 0, -0.035]} material={turned ? darkMaterial() : pearlMaterial(memory)}>
        <planeGeometry args={[width * 0.85, height * 0.85]} />
      </mesh>
    </group>
  )
}

/** Floating dust. Flows backwards when `reverse` (a memory being lost). */
export function Dust({ count = 400, radius = 8, height = 6, memory = 1, reverse = false }: WithMemory & { count?: number; radius?: number; height?: number; reverse?: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null)
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * radius
      const a = Math.random() * Math.PI * 2
      pos.set([Math.cos(a) * r, Math.random() * height, Math.sin(a) * r], i * 3)
      seed[i] = Math.random()
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 1))
    return g
  }, [count, radius, height])
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uHeight: { value: height }, uMemory: { value: memory }, uDir: { value: reverse ? -1 : 1 } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useEffect(() => {
    uniforms.uMemory.value = memory
    uniforms.uDir.value = reverse ? -1 : 1
  }, [memory, reverse, uniforms])
  useFrame((_, dt) => {
    if (!FROZEN) uniforms.uTime.value += dt
  })
  useEffect(() => () => geom.dispose(), [geom])
  return (
    <points geometry={geom}>
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          attribute float seed; uniform float uTime; uniform float uHeight; uniform float uDir; varying float vA;
          void main(){
            vec3 p = position;
            p.y = mod(p.y + uDir * uTime * (0.05 + seed * 0.08), uHeight);
            p.x += sin(uTime * 0.2 + seed * 20.0) * 0.3;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = (2.0 + seed * 3.0) * (6.0 / -mv.z);
            vA = 0.25 + 0.5 * seed;
            gl_Position = projectionMatrix * mv;
          }`}
        fragmentShader={`
          uniform float uMemory; varying float vA;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            vec3 warm = vec3(1.0, 0.85, 0.6);
            vec3 cold = vec3(0.55, 0.6, 0.68);
            gl_FragColor = vec4(mix(cold, warm, uMemory), vA * (1.0 - d * 2.0) * mix(1.4, 0.6, uMemory));
          }`}
      />
    </points>
  )
}
