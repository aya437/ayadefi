// /dev/atmosphere: the study that sets the level for the whole site. A living nerve cell the size of a
// cathedral, furnished as a museum: one dendrite column held by a brass collar, a bench, a framed picture hung
// from a fibre, a rope protecting a root, a wall label naming the neuron, folds above in the dark.
import { useMemo } from 'react'
import * as THREE from 'three'
import { surface } from '../../kit/three/surface'
import { ContactShadow, LampPool, bakeAO } from '../../kit/three/light'
import { roundedSlabGeometry } from '../../kit/three/geometry'
import { Plaque, RopeBarrier } from '../../kit/three/parts'
import { dendriteTubes, grow, mergeGrowths, NerveAmbient, NerveLights, NerveNetwork, Nerves, tubesGeometry, type Branch } from '../../kit/three/nerve'

/** The last network built, for the /dev/nerve buttons. */
export const study: { net: NerveNetwork | null; tips: number[] } = { net: null, tips: [] }

/** Huge soft ridges above the visitor, barely lit: the folds of the brain as a night landscape. */
export function Folds({ y = 11, size = 60, memory = 1 }: { y?: number; size?: number; memory?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(size, size, 120, 120)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getY(i)
      // meandering gyri: ridges that wander, with sulci between them; the canopy curves down into far walls
      const w = Math.sin(x * 0.35 + Math.sin(z * 0.21) * 2.2) * Math.cos(z * 0.3 + Math.sin(x * 0.17) * 1.8)
      const h = Math.pow(Math.abs(w), 0.6) * 1.6 + Math.sin(x * 0.9 + z * 0.7) * 0.12
      const r2 = x * x + z * z
      p.setZ(i, -h - r2 * 0.02)
    }
    g.computeVertexNormals()
    g.rotateX(Math.PI / 2)
    return g
  }, [size])
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color('#2c1820').lerp(new THREE.Color('#202024'), 1 - memory), roughness: 0.95, envMapIntensity: 0.05, side: THREE.DoubleSide }), [memory])
  return <mesh geometry={geo} material={mat} position={[0, y, 0]} />
}

export function Atmosphere() {
  const { net, geo, trunk, tips } = useMemo(() => {
    // a pyramidal cell: one thick apical dendrite rising into a tuft, basal dendrites splaying at its foot
    const apical = grow({ seed: 11, root: [0, -0.2, -3], dir: [0.05, 1, 0], length: 4.6, radius: 0.24, depth: 6, angle: 0.55, lengthDecay: 0.68, curl: 0.22, bias: [0, 1, 0], biasStrength: 0.6, triple: 0.35, density: 6 })
    const basal = [0, 1, 2, 3, 4].map((k) => {
      const a = (k / 5) * Math.PI * 2 + 0.4
      return grow({ seed: 30 + k, root: [Math.cos(a) * 0.1, 0.35, -3 + Math.sin(a) * 0.1], dir: [Math.cos(a), -0.35, Math.sin(a)], length: 0.9, radius: 0.12, depth: 2, angle: 0.6, lengthDecay: 0.85, curl: 0.3, bias: [Math.cos(a) * 0.3, -1, Math.sin(a) * 0.3], biasStrength: 0.5 })
    })
    const { branches, graph } = mergeGrowths([apical, ...basal])
    const net = new NerveNetwork(graph)
    const geo = tubesGeometry(dendriteTubes(branches), 1, 5)
    // roots: a few fibres that leave the trunk at the floor and run under the rope
    const tips = graph.nodes.map((_, i) => i).filter((i) => !graph.edges.some((e) => e.a === i))
    return { net, geo, trunk: branches[0] as Branch, tips }
  }, [])
  study.net = net
  study.tips = tips
  const bench = useMemo(() => bakeAO(roundedSlabGeometry(1.7, 0.44, 0.07, 0.03).clone().rotateX(-Math.PI / 2).translate(0, 0.45, 0), { reach: 0.5 }), [])
  const collarY = 1.25
  const collarR = trunk.radii[Math.round(((collarY + 0.2) / 4.6) * (trunk.radii.length - 1))] ?? 0.25
  return (
    <group>
      <color attach="background" args={['#030407']} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={surface('terrazzo')} receiveShadow>
        <planeGeometry args={[30, 30]} />
      </mesh>
      <Folds />
      {/* the column: a dendrite rising from the floor, branching into the dark */}
      <Nerves net={net} geometry={geo} castShadow living={{ museumLine: 2.4, bone: '#cdb9a6', plum: '#4a2433' }} />
      {/* a cold light behind the column: the living matter shows its edge */}
      <pointLight position={[0.6, 5, -6]} color="#8aa0c8" intensity={6} distance={10} decay={2} />
      {/* its brass collar, numbered like a column in a catalogue */}
      <mesh position={[trunk.points[0][0], collarY, trunk.points[0][2]]} rotation={[Math.PI / 2, 0, 0]} material={surface('brass')}>
        <torusGeometry args={[collarR * 1.12, 0.035, 10, 40]} />
      </mesh>
      <mesh position={[trunk.points[0][0], collarY, trunk.points[0][2]]} material={surface('brass')}>
        <cylinderGeometry args={[collarR * 1.13, collarR * 1.13, 0.12, 40, 1, true]} />
      </mesh>
      <RopeBarrier points={[[-1.3, -1.6], [0, -1.25], [1.3, -1.6]]} />
      <Plaque position={[1.6, 1.05, -1.55]} rotation={[-0.35, -0.3, 0]} title="Neurone pyramidal, n° 214" text="Couche V. Prêté par un visiteur. Merci de ne pas toucher." width={0.55} />
      {/* the bench, and its shadow */}
      <group position={[-1.9, 0, -0.6]} rotation={[0, 0.5, 0]}>
        <mesh geometry={bench} material={surface('walnut', { tint: '#7a5236', ao: true })} castShadow receiveShadow />
        {[-0.7, 0.7].map((x) => (
          <mesh key={x} position={[x, 0.22, 0]} material={surface('brass')} castShadow>
            <boxGeometry args={[0.04, 0.44, 0.36]} />
          </mesh>
        ))}
        <ContactShadow position={[0, 0, 0]} size={[1.9, 0.6]} opacity={0.7} />
      </group>
      {/* a frame hung from a fibre */}
      <group position={[2.6, 2.0, -3.6]} rotation={[0, -0.35, 0]}>
        <mesh material={surface('walnut', { tint: '#5a3a26' })} castShadow>
          <boxGeometry args={[0.9, 1.15, 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[0.72, 0.96]} />
          <meshStandardMaterial color="#2a2420" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.6, 0]} material={surface('brass')}>
          <cylinderGeometry args={[0.004, 0.004, 2.1, 4]} />
        </mesh>
      </group>
      <LampPool position={[-0.6, 5.5, 0.6]} target={[-0.4, 0, -1.6]} intensity={70} angle={0.42} castShadow radius={2.2} />
      <pointLight position={[3.5, 3, 2]} color="#5f7aa8" intensity={2.4} distance={14} decay={2} />
      <NerveLights nets={[net]} intensity={4} distance={4.5} />
      <NerveAmbient net={net} sources={[0]} min={3} max={6} />
    </group>
  )
}
