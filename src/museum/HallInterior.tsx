// Inside the grand hall: the heart of memory, the museum furniture and some quiet incoherences.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { moonPhase } from '../core/progress'
import { useProgress } from '../core/store'
import { hallCases } from '../content/rooms'
import { Bench, GlassCase, Pedestal, Plaque, Portrait, RopeBarrier, Spotlight, Visitor, amberMaterial, brassMaterial, colors, croissantGeometry, darkMaterial, pearlMaterial, roundedSlabGeometry, Instanced, latheGeometry } from '../kit'
import { DOME } from './layout'

const fmtTime = (iso: string) => {
  const d = new Date(iso)
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}, ${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`
}

/** The heart of memory: a golden sphere that shines with the moon. */
function Heart({ memory }: { memory: number }) {
  const phase = useProgress((s) => moonPhase(s.p))
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.elapsedTime * 0.05
  })
  return (
    <group position={[0, DOME.height * 0.55, 0]}>
      <mesh ref={ref} material={memory > 0.3 ? amberMaterial(0.35 + phase * 0.9) : pearlMaterial(0.1)} scale={1.15}>
        <icosahedronGeometry args={[1, 5]} />
      </mesh>
      <pointLight color={colors.amber} intensity={memory > 0.3 ? 14 + phase * 20 : 1} distance={16} decay={1.8} />
      <mesh position={[0, 2.4, 0]} material={brassMaterial(memory)}>
        <cylinderGeometry args={[0.015, 0.015, 2.6, 6]} />
      </mesh>
    </group>
  )
}

/** A wall clock whose hand turns backwards (a clue). */
function BackwardsClock({ memory, ...p }: { memory: number; position: [number, number, number]; rotation: [number, number, number] }) {
  const hand = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (hand.current) hand.current.rotation.z += dt * 0.35
  })
  return (
    <group {...p}>
      <mesh material={brassMaterial(memory)} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.05, 40]} />
      </mesh>
      <mesh position={[0, 0, 0.03]} material={pearlMaterial(memory)}>
        <circleGeometry args={[0.38, 40]} />
      </mesh>
      <mesh ref={hand} position={[0, 0, 0.05]} material={darkMaterial()}>
        <planeGeometry args={[0.03, 0.62]} />
      </mesh>
    </group>
  )
}

export function HallInterior({ memory }: { memory: number }) {
  const p = useProgress((s) => s.p)
  const restored = p.finale === 'restored'
  const R = DOME.radius
  const portraits = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8
        return { a, pos: [Math.sin(a) * (R - 0.75), 1.9, Math.cos(a) * (R - 0.75)] as [number, number, number] }
      }),
    [R],
  )
  const racks = useMemo(() => Array.from({ length: 6 }, (_, i) => [-4.1 + (i % 3) * 0.18, 1.0 + Math.floor(i / 3) * 0.2, 1.6] as [number, number, number]), [])
  return (
    <group>
      <Heart memory={memory} />
      {/* balcony ring, like a mezzanine */}
      <mesh position={[0, 3.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={pearlMaterial(memory)}>
        <torusGeometry args={[R - 0.9, 0.12, 10, 72]} />
      </mesh>
      {/* the portraits all face the wall, until the end */}
      {portraits.map(({ a, pos }, i) => (
        <Portrait key={i} position={pos} rotation={[0, a + Math.PI, 0]} turned={!restored} memory={memory} width={0.7} height={0.9} />
      ))}
      {/* ticket desk and the visitor plaque engraved with your own arrival time */}
      <group position={[2.2, 0, 3.6]} rotation={[0, -0.5, 0]}>
        <mesh geometry={roundedSlabGeometry(1.8, 1.0, 0.6, 0.12)} position={[0, 0.5, 0]} material={pearlMaterial(memory)} castShadow />
        <mesh geometry={roundedSlabGeometry(1.9, 0.06, 0.7, 0.03)} position={[0, 1.02, 0]} material={brassMaterial(memory)} />
        <Plaque position={[0, 0.55, 0.32]} title="Billetterie" text={`Visiteur attendu le ${fmtTime(p.arrivedAt)}.`} width={0.8} memory={memory} />
      </group>
      {/* the pastry croissant under glass, missing one more bite at each visit */}
      <GlassCase position={[-2.6, 0, 3.2]} size={[0.7, 0.45, 0.7]} memory={memory}>
        <mesh geometry={croissantGeometry(p.visits - 1)} position={[0, 0.12, 0]} rotation={[0, 0.6, 0]} castShadow>
          <meshStandardMaterial color="#c98a3c" roughness={0.55} />
        </mesh>
      </GlassCase>
      <Plaque position={[-2.6, 0.95, 3.75]} rotation={[-0.6, 0, 0]} title="Croissant, vers 2026" text="Viennoiserie. Pâte feuilletée, beurre. Témoin de la dernière nuit. Prière de ne pas le finir." width={0.6} memory={memory} />
      <RopeBarrier points={[[-3.3, 3.9], [-2.6, 4.2], [-1.9, 3.9]]} memory={memory} />
      {/* audio-guide rack */}
      <mesh geometry={roundedSlabGeometry(0.7, 1.4, 0.2, 0.05)} position={[-4, 0.7, 1.5]} material={darkMaterial()} />
      <Instanced geometry={latheGeometry('audioguide', [[0, 0], [0.04, 0], [0.04, 0.14], [0.02, 0.16], [0, 0.16]], 8)} material={brassMaterial(memory)} positions={racks} />
      {/* floor plan on a stand, guestbook, benches, small cases of other successes */}
      <group position={[0.6, 0, 4.4]}>
        <mesh material={brassMaterial(memory)} position={[0, 0.6, 0]}><cylinderGeometry args={[0.03, 0.05, 1.2, 8]} /></mesh>
        <Plaque position={[0, 1.25, 0]} rotation={[-0.4, 0, 0]} title="Plan du musée" text="Trois branches. Neuf salles. Vous êtes ici." width={0.7} memory={memory} />
      </group>
      <Pedestal position={[3.6, 0, 1.6]} memory={memory} height={1} />
      <Plaque position={[3.6, 1.06, 1.6]} rotation={[-Math.PI / 2 + 0.3, 0, 0]} title="Livre d’or" text="Inventaire du musée, mis à jour en 2049." width={0.45} memory={memory} />
      <Bench position={[0, 0, -2.6]} memory={memory} />
      <Bench position={[-3.2, 0, -1]} rotation={[0, 1.2, 0]} memory={memory} />
      {hallCases.map((c, i) => {
        const a = -0.9 + i * 0.9
        return (
          <group key={c.id} position={[Math.sin(a + Math.PI) * 3.6, 0, Math.cos(a + Math.PI) * 3.6]} rotation={[0, a, 0]}>
            <GlassCase memory={memory} size={[0.5, 0.5, 0.5]}>
              <mesh position={[0, 0.2, 0]} material={i === 0 ? darkMaterial() : brassMaterial(memory)}>
                <torusKnotGeometry args={[0.1, 0.03, 48, 8, 2 + i, 3]} />
              </mesh>
            </GlassCase>
            <Plaque position={[0, 0.8, 0.45]} rotation={[-0.5, 0, 0]} title={c.title} text={c.year} width={0.5} memory={memory} />
          </group>
        )
      })}
      <BackwardsClock memory={memory} position={[0, 2.6, -(R - 0.7)]} rotation={[0, 0, 0]} />
      <Visitor position={[1.2, 0, 2.2]} rotation={[0, 3.4, 0]} memory={memory} />
      <Visitor position={[-1.4, 0, -0.6]} rotation={[0, 0.7, 0]} memory={memory} />
      <SilentVisitor memory={memory} />
      <Spotlight position={[-2.6, 3.4, 4.6]} target={[-2.6, 1, 3.2]} intensity={14} angle={0.35} />
    </group>
  )
}

/** The same silent visitor, in the same pose, in every room (a clue). */
export function SilentVisitor({ memory = 1, position = [-4.4, 0, 2.4] as [number, number, number] }: { memory?: number; position?: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, 2.3, 0]}>
      <Visitor memory={memory} />
      <mesh position={[0, 1.42, 0]} rotation={[Math.PI / 2, 0, 0]} material={amberMaterial(0.25)}>
        <torusGeometry args={[0.13, 0.03, 8, 20]} />
      </mesh>
    </group>
  )
}
