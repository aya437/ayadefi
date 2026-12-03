// Room architecture: a neuron vault of pearl ribs and blue glass. Used by TrialRoom, MemoryRoom and the hall.
import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { colors } from '../tokens'
import { latheGeometry, roundedSlabGeometry, taperedTubeGeometry } from './geometry'
import { accentMaterial, glassMaterial, pearlMaterial } from './materials'
import { Arch, Dust, Floor, Plaque } from './parts'

type V3 = [number, number, number]

/** Curve of a rib from the floor to the crown. */
function ribPoints(r: number, h: number, a: number): V3[] {
  const c = Math.cos(a)
  const s = Math.sin(a)
  return [
    [r * c, -0.1, r * s],
    [r * 1.02 * c, h * 0.35, r * 1.02 * s],
    [r * 0.86 * c, h * 0.7, r * 0.86 * s],
    [r * 0.45 * c, h * 0.95, r * 0.45 * s],
    [0, h, 0],
  ]
}

export interface VaultProps {
  radius?: number
  height?: number
  ribs?: number
  memory?: number
  /** small accent line on the floor ring */
  accent?: string
  /** an opening (arch) at the back, where the visitor came in */
  door?: boolean
  /** where the opening is, as a fraction of a turn (0.25 = +Z, the visitor's side) */
  doorAt?: number
  /** floating dust (off for small pods on the map) */
  dust?: boolean
  /** thickness of the ribs at the floor */
  ribRadius?: number
  children?: ReactNode
}

/** A domed room: tapered pearl ribs that flow into the crown, a glass skin, an arcade, a dark floor. */
export function NeuronVault({ radius = 7, height = 7.5, ribs = 10, memory = 1, accent, door = true, doorAt = 0.75, dust = true, ribRadius = 0.32, children }: VaultProps) {
  const ribGeos = useMemo(
    () =>
      Array.from({ length: ribs }, (_, i) => {
        const a = (i / ribs) * Math.PI * 2 + Math.PI / ribs
        return taperedTubeGeometry(`rib:${radius}:${height}:${ribs}:${ribRadius}:${i}`, ribPoints(radius, height, a), ribRadius, ribRadius * 0.25, 40)
      }),
    [radius, height, ribs, ribRadius],
  )
  const skin = useMemo(() => {
    const prof: [number, number][] = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      const p = new THREE.CatmullRomCurve3(ribPoints(radius - 0.05, height - 0.1, 0).map((q) => new THREE.Vector3(...q))).getPoint(t)
      prof.push([Math.max(0.001, Math.hypot(p.x, p.z)), p.y])
    }
    return latheGeometry(`skin:${radius}:${height}`, prof, 48)
  }, [radius, height])
  const arcade = useMemo(
    () =>
      Array.from({ length: ribs }, (_, i) => {
        const a = (i / ribs) * Math.PI * 2
        return { a, pos: [Math.cos(a) * (radius - 0.25), 0, Math.sin(a) * (radius - 0.25)] as V3 }
      }),
    [ribs, radius],
  )
  const archW = 2 * Math.PI * radius / ribs * 0.62
  return (
    <group>
      <Floor radius={radius + 0.4} memory={memory} />
      {accent && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={accentMaterial(accent, 0.35 * memory + 0.05)}>
          <ringGeometry args={[radius * 0.42, radius * 0.425, 96]} />
        </mesh>
      )}
      {ribGeos.map((g, i) => (
        <mesh key={i} geometry={g} material={pearlMaterial(memory)} castShadow />
      ))}
      <mesh geometry={skin} material={glassMaterial(memory, 0.5)} renderOrder={2} />
      {arcade.map(({ a, pos }, i) =>
        door && i === Math.round(ribs * doorAt) % ribs ? null : (
          <Arch key={i} width={archW} height={2.6} memory={memory} position={pos} rotation={[0, -a + Math.PI / 2, 0]} thick={0.14} depth={0.3} />
        ),
      )}
      {/* crown ring where the ribs meet */}
      <mesh position={[0, height - 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={pearlMaterial(memory)}>
        <torusGeometry args={[0.45, 0.12, 12, 32]} />
      </mesh>
      {dust && <Dust radius={radius * 0.8} height={height * 0.8} memory={memory} count={Math.round(160 + 200 * (1 - memory))} />}
      {dust && <hemisphereLight args={[colors.glass, colors.night, 0.35 + 0.35 * memory]} />}
      {children}
    </group>
  )
}

/** The central stage of a trial room: a low round platform, marked "VOTRE PROJET ICI" until a team fills it. */
export function Stage({ memory = 1, marker = true, radius = 1.8, children, ...p }: { memory?: number; marker?: boolean; radius?: number; children?: ReactNode; position?: V3 }) {
  const g = latheGeometry(`stage:${radius}`, [[0, 0], [radius, 0], [radius + 0.08, 0.06], [radius, 0.18], [0, 0.18]], 48)
  return (
    <group {...p}>
      <mesh geometry={g} material={pearlMaterial(memory)} receiveShadow castShadow />
      {marker && (
        <Plaque title="VOTRE PROJET ICI" text="Scene.tsx et Project.tsx" width={0.9} position={[0, 0.55, radius - 0.1]} rotation={[-0.4, 0, 0]} memory={memory} />
      )}
      <group position={[0, 0.18, 0]}>{children}</group>
    </group>
  )
}

/** Shared slab used by desks and counters. */
export const deskGeometry = () => roundedSlabGeometry(1.6, 0.7, 0.9, 0.1)
