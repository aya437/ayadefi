// The one unique 3D object of each memory room. The branch object travels, transformed:
// branch 1 a token -> a photocopied sheet -> a name drawn from a glass bowl;
// branch 2 a twisted word -> words from old books -> a saved word;
// branch 3 the Veilleur -> a screen that answers -> an empty stand.
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef, type ComponentType } from 'react'
import * as THREE from 'three'
import { Pedestal, brassMaterial, darkMaterial, glassMaterial, latheGeometry, pearlMaterial, roundedSlabGeometry, textTexture, amberMaterial } from '../../kit'
import type { MemoryId } from '../../core/progress'

interface P {
  memory: number
}

function Photocopieuse({ memory }: P) {
  const light = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (light.current) light.current.position.x = Math.sin(clock.elapsedTime * 1.2) * 0.45
  })
  return (
    <group>
      <mesh geometry={roundedSlabGeometry(1.4, 0.9, 0.9, 0.08)} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.45, 0]} material={pearlMaterial(memory)} castShadow />
      <mesh position={[0, 0.92, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glassMaterial(memory, 0.8)}>
        <planeGeometry args={[1.1, 0.7]} />
      </mesh>
      <mesh ref={light} position={[0, 0.91, 0]} rotation={[-Math.PI / 2, 0, 0]} material={amberMaterial(0.6 * memory)}>
        <planeGeometry args={[0.04, 0.68]} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.85, 0.5 + i * 0.012, 0.1 - i * 0.03]} rotation={[-Math.PI / 2, 0, 0.1 * i]} material={pearlMaterial(1)}>
          <planeGeometry args={[0.42, 0.3]} />
        </mesh>
      ))}
    </group>
  )
}

function BolDeVerre({ memory }: P) {
  const bowl = latheGeometry('bowl', [[0, 0], [0.2, 0], [0.22, 0.04], [0.5, 0.25], [0.62, 0.55], [0.6, 0.7], [0.58, 0.7]], 48)
  const papers = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ x: Math.cos(i * 2.3) * 0.32 * ((i % 5) / 5 + 0.2), z: Math.sin(i * 2.3) * 0.32 * ((i % 4) / 4 + 0.2), y: 0.12 + (i % 6) * 0.04, r: i })), [])
  return (
    <group>
      <Pedestal memory={memory} height={0.9} />
      <group position={[0, 0.9, 0]}>
        <mesh geometry={bowl} material={glassMaterial(memory, 0.7)} />
        {papers.map((p) => (
          <mesh key={p.r} position={[p.x, p.y, p.z]} rotation={[p.r, p.r * 0.7, 0]} material={pearlMaterial(memory)}>
            <planeGeometry args={[0.12, 0.06]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function MotsTordus({ memory }: P) {
  const group = useRef<THREE.Group>(null)
  const words = ['morning', 'upon', 'overlooks', 'inquiry', 'lantern', 'vessel']
  const mats = useMemo(
    () => words.map((w) => new THREE.MeshBasicMaterial({ map: textTexture({ title: w, width: 256, height: 96, color: '#e6e4df' }), transparent: true, side: THREE.DoubleSide })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  useFrame(({ clock }) => {
    if (!group.current) return
    group.current.children.forEach((c, i) => {
      c.position.y = 1.2 + i * 0.28 + Math.sin(clock.elapsedTime * 0.6 + i) * 0.06
      c.rotation.z = Math.sin(clock.elapsedTime * 0.4 + i) * 0.15
    })
  })
  return (
    <group>
      <Pedestal memory={memory} height={0.8} />
      <group ref={group}>
        {mats.map((m, i) => (
          <mesh key={i} material={m} position={[Math.sin(i * 1.7) * 0.6, 1.2 + i * 0.28, Math.cos(i * 1.7) * 0.3]} scale={[1.2, 0.45, 1]}>
            <planeGeometry args={[0.8, 0.3]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function MotSauve({ memory }: P) {
  const ring = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ring.current) ring.current.scale.setScalar(1 + ((clock.elapsedTime * 0.5) % 1) * 0.8)
  })
  return (
    <group>
      <Pedestal memory={memory} height={0.9} />
      <mesh position={[0, 1.4, 0]} material={amberMaterial(0.5 * memory + 0.1)} scale={0.14}>
        <icosahedronGeometry args={[1, 3]} />
      </mesh>
      <mesh ref={ring} position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]} material={glassMaterial(memory, 0.6)}>
        <torusGeometry args={[0.3, 0.01, 8, 48]} />
      </mesh>
    </group>
  )
}

function Ecran({ memory }: P) {
  const cursor = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (cursor.current) cursor.current.visible = Math.floor(clock.elapsedTime * 2) % 2 === 0
  })
  const tex = useMemo(() => textTexture({ title: 'bonjour', text: '', width: 512, height: 300, color: '#cfe6ff', background: '#0a1426' }), [])
  return (
    <group>
      <Pedestal memory={memory} height={0.9} />
      <group position={[0, 1.55, 0]}>
        <mesh geometry={roundedSlabGeometry(1.1, 0.7, 0.06, 0.05)} material={darkMaterial()} />
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1, 0.6]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
        <mesh ref={cursor} position={[-0.05, 0.12, 0.045]} material={amberMaterial(1)}>
          <planeGeometry args={[0.03, 0.08]} />
        </mesh>
      </group>
    </group>
  )
}

function SocleVide({ memory }: P) {
  return (
    <group>
      <Pedestal memory={memory} height={1.1} />
      <mesh position={[0, 1.12, 0]} rotation={[-Math.PI / 2, 0, 0]} material={brassMaterial(memory)}>
        <ringGeometry args={[0.12, 0.16, 48]} />
      </mesh>
    </group>
  )
}

export const centrepieces: Record<MemoryId, ComponentType<P>> = {
  'passe-1': Photocopieuse,
  'futur-1': BolDeVerre,
  'passe-2': MotsTordus,
  'futur-2': MotSauve,
  'passe-3': Ecran,
  'futur-3': SocleVide,
}
