// The photographed study set for /dev/kit: real materials, one warm lamp, one cold fill, real darkness.
import { useMemo } from 'react'
import * as THREE from 'three'
import { surface } from '../../kit/three/surface'
import { ContactShadow, LampPool, LightShaft, bakeAO } from '../../kit/three/light'
import { roundedSlabGeometry, latheGeometry } from '../../kit/three/geometry'
import { Plaque } from '../../kit/three/parts'

function Bench({ position, rotation = 0 }: { position: [number, number, number]; rotation?: number }) {
  const seat = useMemo(() => bakeAO(roundedSlabGeometry(1.6, 0.42, 0.07, 0.03).clone().rotateX(-Math.PI / 2).translate(0, 0.44, 0), { reach: 0.5 }), [])
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh geometry={seat} material={surface('walnut', { tint: '#7a5236', ao: true })} castShadow receiveShadow />
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.21, 0]} material={surface('brass')} castShadow>
          <boxGeometry args={[0.04, 0.42, 0.36]} />
        </mesh>
      ))}
      <ContactShadow position={[0, 0, 0]} size={[1.8, 0.6]} opacity={0.7} />
    </group>
  )
}

function ArchWall() {
  // a thick plaster wall with an arched opening, carved from a shape
  const geo = useMemo(() => {
    const w = 6
    const h = 4.2
    const s = new THREE.Shape()
    s.moveTo(-w / 2, 0)
    s.lineTo(w / 2, 0)
    s.lineTo(w / 2, h)
    s.lineTo(-w / 2, h)
    s.lineTo(-w / 2, 0)
    const hole = new THREE.Path()
    const r = 0.75
    hole.moveTo(-r, 0)
    hole.lineTo(-r, 2.2)
    hole.absarc(0, 2.2, r, Math.PI, 0, true)
    hole.lineTo(r, 0)
    hole.lineTo(-r, 0)
    s.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 24 })
    return bakeAO(g, { reach: 1.1, strength: 0.5 })
  }, [])
  return <mesh geometry={geo} position={[1.4, 0, -2.4]} material={surface('plaster', { ao: true })} receiveShadow castShadow />
}

export function KitSet() {
  const pedestal = useMemo(() => latheGeometry('kit-pedestal', [[0, 0], [0.3, 0], [0.3, 0.06], [0.22, 0.1], [0.22, 1.0], [0.28, 1.04], [0.28, 1.08], [0, 1.08]], 48), [])
  return (
    <group>
      <color attach="background" args={['#040609']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={surface('terrazzo')} receiveShadow>
        <planeGeometry args={[20, 20]} />
      </mesh>
      <ArchWall />
      <mesh position={[-1.5, 0, -1.1]} geometry={pedestal} material={surface('plaster', { tint: '#ece6da' })} castShadow receiveShadow />
      <ContactShadow position={[-1.5, 0, -1.1]} size={[0.8, 0.8]} />
      <mesh position={[-1.5, 1.22, -1.1]} castShadow>
        <sphereGeometry args={[0.13, 32, 16]} />
        <meshStandardMaterial color="#c8a26a" metalness={1} roughness={0.32} />
      </mesh>
      <Plaque position={[-1.5, 1.0, -0.75]} rotation={[-0.4, 0, 0]} title="Vingt watts" text="Une ampoule de la taille d’un poing." width={0.5} />
      <Bench position={[0.2, 0, -0.2]} rotation={0.1} />
      <mesh position={[-3.2, 0.6, -1]} material={surface('felt')}>
        <boxGeometry args={[0.6, 1.2, 0.6]} />
      </mesh>
      <LampPool position={[-1.3, 4.4, -0.2]} target={[-1.5, 0, -1.1]} intensity={55} angle={0.36} castShadow radius={1.5} />
      <LightShaft from={[-1.3, 4.3, -0.2]} to={[-1.5, 0.2, -1.1]} radiusTop={0.12} radiusBottom={0.95} color="#ffc98a" strength={0.07} />
      {/* the room around, lost in the dark */}
      <mesh position={[0, 3, -7]} material={surface('plaster', { tint: '#6a645c' })} receiveShadow>
        <boxGeometry args={[18, 6, 0.4]} />
      </mesh>
      <mesh position={[-6, 3, -1]} rotation={[0, Math.PI / 2, 0]} material={surface('plaster', { tint: '#6a645c' })} receiveShadow>
        <boxGeometry args={[14, 6, 0.4]} />
      </mesh>
      <pointLight position={[3, 3.2, 2]} color="#6f8bb8" intensity={2.2} distance={11} decay={2} />
    </group>
  )
}
