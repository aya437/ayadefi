// CINEMA D: la Salle des Pas perdus, inside the cell body. A low vestibule, then a round nave 20 m high.
// Twelve pyramidal dendrites rise as columns and knit the vault of folds; the chandelier is the nucleus and the
// progress display; the three great doors are synapses. Every memory a visitor brings back lights a branch.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { BRANCHES, kindOf, memoryLevel, ROOMS, type Branch, type Progress, type RoomId } from '../../core/progress'
import { useProgress } from '../../core/store'
import { sfx } from '../../core/audio'
import { Crescent, Plaque, RopeBarrier, Visitor, darkMaterial, latheGeometry } from '../../kit'
import { visitorGeometry } from '../../kit/three/geometry'
import { surface } from '../../kit/three/surface'
import { ContactShadow, LightShaft, playCue } from '../../kit/three/light'
import { dendriteTubes, grow, mergeGrowths, NerveAmbient, NerveLights, NerveNetwork, Nerves, rng, tubesGeometry, type V3 } from '../../kit/three/nerve'
import { Synapse, type SynapseHandle } from '../../kit/three/nerve/synapse'
import { rooms } from '../../content/rooms'
import { useCamera } from '../camera/store'
import { Folds } from './atmosphere'

/** The plan. Everything else is placed from these numbers. */
export const HALL = {
  centre: [0, 0, -19] as V3,
  radius: 16,
  height: 17,
  oculus: [4, 19.3, -22] as V3,
  beam: [-2, 0, -18] as V3,
  desk: { pos: [-7.5, 0, -13] as V3, yaw: Math.atan2(7.5, 13) },
  gallery: [14.6, 0, -11.5] as V3,
  doors: {
    1: { pos: [-13.5, 0, -26] as V3, yaw: Math.atan2(13.5, 7), leaf: 'felt' as const, tint: '#2f4a3a' },
    2: { pos: [0, 0, -34.5] as V3, yaw: 0, leaf: 'brass' as const, tint: '#6d7276' },
    3: { pos: [13.5, 0, -26] as V3, yaw: -Math.atan2(13.5, 7), leaf: 'walnut' as const, tint: '#8a6a48' },
  } as Record<Branch, { pos: V3; yaw: number; leaf: 'felt' | 'brass' | 'walnut'; tint: string }>,
}

/** A point `d` metres in front of a wing door, towards the centre of the nave. */
export function beforeDoor(b: Branch, d: number, y = 1.6): V3 {
  const { pos, yaw } = HALL.doors[b]
  return [pos[0] + Math.sin(yaw) * d, y, pos[2] + Math.cos(yaw) * d]
}

/** A room is "remembered" when its trial is won or its memory visited. Lights its bulbs. */
export function remembered(p: Progress, id: RoomId): boolean {
  if (p.finale === 'restored') return true
  if (p.finale === 'forgotten') return p.recalls[Number(id.slice(-1)) as Branch]
  return kindOf(id) === 'trial' ? p.values[id as 'salle-1'] === 1 : p.visited.includes(id as 'passe-1')
}

/** How far the story has gone, 0..9. Visitors leave and Selma moves with it. */
export function storySteps(p: Progress) {
  return ROOMS.filter((r) => remembered(p, r)).length
}

const living = { museumLine: 3.5, bone: '#9c8a78', plum: '#33202a' }
const dir2 = (a: V3, b: V3) => {
  const x = b[0] - a[0]
  const z = b[2] - a[2]
  const l = Math.hypot(x, z) || 1
  return [x / l, z / l] as const
}

// ---------------------------------------------------------------- shell: floor, wall, vestibule, vault, balcony

function Shell({ memory }: { memory: number }) {
  const c = HALL.centre
  const wall = useMemo(() => {
    // the front of the drum leaves a 6 m mouth for the vestibule
    const gap = 0.2
    const g = new THREE.CylinderGeometry(HALL.radius + 0.4, HALL.radius + 0.4, HALL.height, 96, 1, true, gap, Math.PI * 2 - gap * 2)
    g.translate(0, HALL.height / 2, 0)
    return g
  }, [])
  const inlay = useMemo(() => {
    // a brass line in the floor: from the mouth to the centre, then branching to the three doors
    const pts = (from: V3, to: V3, bend: number): V3[] => {
      const out: V3[] = []
      for (let k = 0; k <= 24; k++) {
        const t = k / 24
        const x = from[0] + (to[0] - from[0]) * t + Math.sin(t * Math.PI) * bend
        const z = from[2] + (to[2] - from[2]) * t
        out.push([x, 0.006, z])
      }
      return out
    }
    const hub: V3 = [0, 0, -17]
    const lines = [pts([0, 0, -3], hub, 0), ...BRANCHES.map((b) => pts(hub, beforeDoor(b, 0.6, 0), b === 2 ? 0 : b === 1 ? 0.8 : -0.8))]
    return lines.map((l) => {
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p))), 48, 0.045, 4, false)
      g.scale(1, 0.15, 1)
      return g
    })
  }, [])
  return (
    <group>
      <mesh position={[c[0], 0, c[2]]} rotation={[-Math.PI / 2, 0, 0]} material={surface('terrazzo', { memory })} receiveShadow>
        <circleGeometry args={[HALL.radius + 0.5, 96]} />
      </mesh>
      {inlay.map((g, i) => (
        <mesh key={i} geometry={g} material={surface('brass', { memory })} />
      ))}
      <mesh geometry={wall} position={[c[0], 0, c[2]]} material={surface('plaster', { memory, tint: '#b3a898', floorY: 0 })} receiveShadow />
      {/* the vault: brain folds, curving down into the drum */}
      <group position={[c[0], 0, c[2]]}>
        <Folds y={20.2} size={36} memory={memory} />
      </group>
      {/* the vestibule: 3.2 m, low, so that the nave explodes open */}
      <group position={[0, 0, -2.6]}>
        <mesh position={[0, 0, 0.6]} rotation={[-Math.PI / 2, 0, 0]} material={surface('terrazzo', { memory })}>
          <planeGeometry args={[7, 6]} />
        </mesh>
        <mesh position={[0, 3.4, -0.1]} material={surface('plaster', { memory, tint: '#8f8577' })}>
          <boxGeometry args={[7.4, 0.4, 6]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 3.5, 1.6, 0.2]} material={surface('plaster', { memory, tint: '#a39888', floorY: 0 })}>
            <boxGeometry args={[0.4, 3.2, 6]} />
          </mesh>
        ))}
        {/* the closed outer door behind the visitor */}
        <mesh position={[0, 1.6, 3.05]} material={surface('walnut', { memory, tint: '#3a2618' })}>
          <boxGeometry args={[6.6, 3.2, 0.2]} />
        </mesh>
      </group>
      {/* balcony at 8 m: a slab, a rail, nothing else */}
      <mesh position={[c[0], 8, c[2]]} rotation={[-Math.PI / 2, 0, 0]} material={surface('plaster', { memory, tint: '#6f665c' })}>
        <ringGeometry args={[HALL.radius - 1.1, HALL.radius + 0.4, 96, 1]} />
      </mesh>
      <mesh position={[c[0], 9, c[2]]} rotation={[Math.PI / 2, 0, 0]} material={surface('brass', { memory })}>
        <torusGeometry args={[HALL.radius - 1.05, 0.04, 6, 120]} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- the twelve columns (pyramidal dendrites)

function Columns({ memory }: { memory: number }) {
  const c = HALL.centre
  const { net, geo, collars, roots } = useMemo(() => {
    const list = []
    const collars: V3[] = []
    for (let k = 0; k < 12; k++) {
      const a = Math.PI / 12 + (k * Math.PI) / 6
      const root: V3 = [c[0] + Math.sin(a) * 15, 0, c[2] + Math.cos(a) * 15]
      const inward: V3 = [-Math.sin(a), 0, -Math.cos(a)]
      list.push(
        grow({
          seed: 300 + k,
          root,
          dir: [inward[0] * 0.08, 1, inward[2] * 0.08],
          length: 8,
          radius: 0.5,
          depth: 4,
          angle: 0.62,
          lengthDecay: 0.66,
          curl: 0.22,
          bias: [inward[0] * 0.7, 1, inward[2] * 0.7],
          biasStrength: 0.3,
          density: 1.6,
        }),
      )
      collars.push([root[0] + inward[0] * 0.08 * 2.4, 2.4, root[2] + inward[2] * 0.08 * 2.4])
    }
    const { branches, graph } = mergeGrowths(list)
    const net = new NerveNetwork(graph)
    const roots = graph.nodes.map((n, i) => (n.pos[1] < 0.01 ? i : -1)).filter((i) => i >= 0)
    return { net, geo: tubesGeometry(dendriteTubes(branches, { spines: false }), 0, 8), collars, roots }
  }, [c])
  const collar = useMemo(() => new THREE.TorusGeometry(0.5, 0.07, 8, 28).rotateX(Math.PI / 2), [])
  const ref = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = new THREE.Matrix4()
    collars.forEach((p, i) => ref.current?.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])))
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [collars])
  return (
    <group>
      <Nerves net={net} geometry={geo} living={living} />
      <instancedMesh ref={ref} args={[collar, surface('brass', { memory }), collars.length]} />
      {memory > 0.3 && <NerveAmbient net={net} sources={roots} min={5} max={9} />}
      <NerveLights nets={[net]} intensity={4} distance={5} />
    </group>
  )
}

// ---------------------------------------------------------------- the chandelier: the nucleus, 420 bulbs

const BULBS = 420
/** bulbs already shown lit, kept across visits so a new memory lights up in front of the visitor */
const shownLit: Partial<Record<RoomId, number>> = {}

function Chandelier() {
  const p = useProgress((s) => s.p)
  const c = HALL.centre
  const { geo, bulbs, owner } = useMemo(() => {
    const list = BRANCHES.map((b) => {
      const [dx, dz] = dir2(c, HALL.doors[b].pos)
      return grow({ seed: 40 + b, root: [c[0], 18, c[2]], dir: [dx * 0.8, -0.7, dz * 0.8], length: 3.2, radius: 0.12, depth: 5, angle: 0.75, lengthDecay: 0.78, curl: 0.3, bias: [dx, -0.5, dz], biasStrength: 0.25, density: 6 })
    })
    const { branches } = mergeGrowths(list)
    const geo = tubesGeometry(dendriteTubes(branches, { spines: false }), 0, 5)
    // bulbs along each wing's branches; each wing's bulbs are split between its three rooms, root to tip
    const bulbs: V3[] = []
    const owner: RoomId[] = []
    const r = rng(5)
    list.forEach((g, i) => {
      const b = (i + 1) as Branch
      const pts = g.branches.flatMap((br) => br.points.slice(1))
      pts.sort((u, v) => v[1] - u[1])
      for (let k = 0; k < BULBS / 3; k++) {
        const q = pts[Math.floor((k / (BULBS / 3)) * pts.length)]
        bulbs.push([q[0] + (r() - 0.5) * 0.35, q[1] - 0.12 - r() * 0.25, q[2] + (r() - 0.5) * 0.35])
        const third = Math.floor((k / (BULBS / 3)) * 3)
        owner.push(third === 0 ? (`salle-${b}` as RoomId) : third === 1 ? (`passe-${b}` as RoomId) : (`futur-${b}` as RoomId))
      }
    })
    return { geo, bulbs, owner }
  }, [c])
  const ref = useRef<THREE.InstancedMesh>(null)
  const lights = useRef<(THREE.PointLight | null)[]>([])
  const bulbGeo = useMemo(() => new THREE.SphereGeometry(0.055, 8, 6), [])
  const bulbMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), [])
  const index = useMemo(() => {
    const byRoom: Partial<Record<RoomId, number[]>> = {}
    owner.forEach((id, i) => (byRoom[id] ??= []).push(i))
    return byRoom as Record<RoomId, number[]>
  }, [owner])
  const target = useMemo(() => Object.fromEntries(ROOMS.map((id) => [id, remembered(p, id) ? index[id].length : 0])) as Record<RoomId, number>, [p, index])
  // first mount ever: show the state as it is, no animation
  useMemo(() => ROOMS.forEach((id) => (shownLit[id] ??= target[id])), [target])
  const lit = useRef<Record<RoomId, number>>({ ...(shownLit as Record<RoomId, number>) })
  const painted = useRef(-1)
  const on = useMemo(() => new THREE.Color('#ffb45a').multiplyScalar(3.2), [])
  const off = useMemo(() => new THREE.Color('#2a2018'), [])
  // a few pilot bulbs always glow: the nucleus is never quite dark
  const pilot = useMemo(() => new THREE.Color('#ffb45a').multiplyScalar(0.9), [])
  useEffect(() => {
    const m = new THREE.Matrix4()
    bulbs.forEach((q, i) => {
      ref.current?.setMatrixAt(i, m.makeTranslation(q[0], q[1], q[2]))
      ref.current?.setColorAt(i, off)
    })
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [bulbs, off])
  useFrame((_, dt) => {
    let sum = 0
    for (const id of ROOMS) {
      const t = target[id]
      const v = lit.current[id]
      // one bulb after another: a branch lights in about 3 s
      const next = t > v ? Math.min(t, v + dt * (index[id].length / 3)) : t
      if (Math.floor(next) !== Math.floor(v) && t > v && Math.floor(next) % 12 === 0) sfx('click')
      lit.current[id] = next
      shownLit[id] = next
      sum += Math.floor(next) * 97 + ROOMS.indexOf(id)
    }
    if (sum !== painted.current && ref.current) {
      painted.current = sum
      for (const id of ROOMS) index[id].forEach((i, k) => ref.current!.setColorAt(i, k < lit.current[id] ? on : k % 17 === 0 ? pilot : off))
      if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    }
    BRANCHES.forEach((b, i) => {
      const l = lights.current[i]
      if (!l) return
      const ids = ROOMS.filter((id) => id.endsWith(String(b)))
      const f = ids.reduce((a, id) => a + lit.current[id] / index[id].length, 0) / 3
      l.intensity = 12 + f * 70
    })
  })
  return (
    <group>
      <mesh geometry={geo} material={surface('brass')} />
      <instancedMesh ref={ref} args={[bulbGeo, bulbMat, bulbs.length]} />
      {BRANCHES.map((b, i) => {
        const [dx, dz] = dir2(c, HALL.doors[b].pos)
        return <pointLight key={b} ref={(l) => { lights.current[i] = l }} position={[c[0] + dx * 2.5, 11.5, c[2] + dz * 2.5]} color="#ffb260" intensity={4} distance={30} decay={1.6} />
      })}
    </group>
  )
}

// ---------------------------------------------------------------- the oculus and its moonbeam

function Oculus({ dawn }: { dawn: boolean }) {
  const o = HALL.oculus
  const b = HALL.beam
  const spot = useRef<THREE.SpotLight>(null)
  const tgt = useMemo(() => new THREE.Object3D(), [])
  useEffect(() => {
    tgt.position.set(...b)
    if (spot.current) spot.current.target = tgt
  }, [tgt, b])
  const color = dawn ? '#ffd9a8' : '#a9bde0'
  const dust = useMemo(() => {
    const n = 260
    const pos = new Float32Array(n * 3)
    const r = rng(17)
    for (let i = 0; i < n; i++) {
      const t = r()
      const a = r() * Math.PI * 2
      const rad = Math.sqrt(r()) * (2.1 + 0.6 * (1 - t))
      pos.set([b[0] + (o[0] - b[0]) * t + Math.cos(a) * rad, b[1] + (o[1] - b[1]) * t, b[2] + (o[2] - b[2]) * t + Math.sin(a) * rad], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [o, b])
  const pts = useRef<THREE.Points>(null)
  useFrame((_, dt) => {
    if (pts.current) pts.current.rotation.y += dt * 0.004
  })
  return (
    <group>
      <mesh position={o} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.5, 48]} />
        <meshBasicMaterial color={new THREE.Color(color).multiplyScalar(dawn ? 2.2 : 0.55)} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <LightShaft from={o} to={b} radiusTop={2.3} radiusBottom={2.9} color={color} strength={dawn ? 0.3 : 0.14} />
      <spotLight ref={spot} position={o} color={color} intensity={dawn ? 900 : 260} angle={0.16} penumbra={0.5} distance={40} decay={1.4} />
      <primitive object={tgt} />
      <points ref={pts} geometry={dust}>
        <pointsMaterial color={color} size={0.025} transparent opacity={0.55} depthWrite={false} />
      </points>
    </group>
  )
}

// ---------------------------------------------------------------- Selma's desk, the cloakroom, the clock

function deskGeometry() {
  const s = new THREE.Shape()
  const R0 = 2.8
  const R1 = 3.4
  const a0 = -Math.PI / 2 - 0.96
  const a1 = -Math.PI / 2 + 0.96
  s.absarc(0, 0, R1, a0, a1, false)
  s.absarc(0, 0, R0, a1, a0, true)
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 36 })
  g.rotateX(-Math.PI / 2)
  g.translate(0, 0, -3.1)
  return g
}

/** Height of the desk band's centre line at x (local), so things sit on it. */
const deskZ = (x: number) => 3.1 * Math.cos(Math.asin(Math.min(0.99, x / 3.1))) - 3.1

function Desk({ memory, lampOn }: { memory: number; lampOn: boolean }) {
  const desk = useMemo(deskGeometry, [])
  const lamp = latheGeometry('desk-lamp', [[0, 0], [0.11, 0], [0.11, 0.02], [0.02, 0.04], [0.015, 0.42], [0.03, 0.44], [0.16, 0.5], [0.14, 0.52], [0, 0.5]], 20)
  const bell = latheGeometry('bell', [[0, 0], [0.06, 0], [0.055, 0.03], [0.03, 0.06], [0.006, 0.075], [0, 0.08]], 16)
  const stand = latheGeometry('umbrella', [[0, 0], [0.16, 0], [0.15, 0.6], [0.16, 0.62], [0, 0.62]], 18)
  const hooks = useMemo(() => Array.from({ length: 40 }, (_, i) => [-2.9 + i * 0.15, 1.82, -3.15] as V3), [])
  const hookGeo = useMemo(() => new THREE.CylinderGeometry(0.008, 0.008, 0.12, 5).rotateX(Math.PI / 2).translate(0, 0, 0.06), [])
  const hookRef = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    const m = new THREE.Matrix4()
    hooks.forEach((p, i) => hookRef.current?.setMatrixAt(i, m.makeTranslation(...p)))
    if (hookRef.current) hookRef.current.instanceMatrix.needsUpdate = true
  }, [hooks])
  const coat = latheGeometry('coat', [[0, 0], [0.24, 0], [0.22, 0.5], [0.2, 0.9], [0.13, 1.02], [0.04, 1.08], [0, 1.1]], 14)
  const lx = 1.6
  return (
    <group position={HALL.desk.pos} rotation={[0, HALL.desk.yaw, 0]}>
      <mesh geometry={desk} material={surface('walnut', { memory, tint: '#6a4228', ao: true })} castShadow receiveShadow />
      <ContactShadow position={[0, 0, -0.2]} size={[6.4, 1.6]} opacity={0.6} />
      {/* the brass lamp: the only warm thing at this end of the hall */}
      <group position={[lx, 1.08, deskZ(lx) - 0.1]}>
        <mesh geometry={lamp} material={surface('brass', { memory })} castShadow />
        <mesh position={[0, 0.46, 0]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshBasicMaterial color={new THREE.Color('#ffc27a').multiplyScalar(lampOn ? 4 : 0.2)} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0.42, 0.1]} color="#ffb862" intensity={lampOn ? 9 : 0} distance={7} decay={1.8} />
      </group>
      {/* three tickets aligned, a bell, a pile of paper plans, the badge */}
      {[-0.32, 0, 0.32].map((x) => (
        <mesh key={x} position={[x, 1.085, deskZ(x) + 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.2, 0.08]} />
          <meshStandardMaterial color="#e6dcc4" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0.75, 1.084, deskZ(0.75) + 0.1]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[0.07, 0.1]} />
        <meshStandardMaterial color="#cfa65a" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh geometry={bell} position={[-1.1, 1.08, deskZ(-1.1)]} material={surface('brass', { memory })} />
      <mesh position={[-2.0, 1.15, deskZ(-2.0) - 0.05]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.62, 0.14, 0.44]} />
        <meshStandardMaterial color="#d8ccb2" roughness={0.95} />
      </mesh>
      <mesh geometry={stand} position={[3.3, 0, -0.9]} material={surface('brass', { memory })} />
      {/* the cloakroom: forty hooks, one coat */}
      <mesh position={[0, 1.85, -3.2]} rotation={[0, 0, Math.PI / 2]} material={surface('brass', { memory })}>
        <cylinderGeometry args={[0.025, 0.025, 6.4, 8]} />
      </mesh>
      <mesh position={[0, 1.2, -3.3]} material={surface('walnut', { memory, tint: '#3c281a' })}>
        <boxGeometry args={[6.8, 2.4, 0.1]} />
      </mesh>
      <instancedMesh ref={hookRef} args={[hookGeo, surface('brass', { memory }), hooks.length]} />
      <mesh geometry={coat} position={[1.15, 0.68, -3.08]} scale={[1, 1, 0.55]} material={surface('felt', { memory, tint: '#3d3a46' })} castShadow />
      {/* the clock on the wall, stopped at 08:01 */}
      <Clock position={[0, 3.3, -3.24]} memory={memory} />
    </group>
  )
}

function Clock({ position, memory }: { position: V3; memory: number }) {
  const h = ((8 + 1 / 60) / 12) * Math.PI * 2
  const m = (1 / 60) * Math.PI * 2
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={surface('brass', { memory })}>
        <cylinderGeometry args={[0.62, 0.62, 0.08, 40]} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <circleGeometry args={[0.55, 40]} />
        <meshStandardMaterial color="#e9e0cc" roughness={0.8} />
      </mesh>
      <mesh position={[Math.sin(h) * 0.15, Math.cos(h) * 0.15, 0.055]} rotation={[0, 0, -h]} material={darkMaterial()}>
        <boxGeometry args={[0.035, 0.3, 0.01]} />
      </mesh>
      <mesh position={[Math.sin(m) * 0.22, Math.cos(m) * 0.22, 0.06]} rotation={[0, 0, -m]} material={darkMaterial()}>
        <boxGeometry args={[0.022, 0.44, 0.01]} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------- Selma, only ever from behind

/** Where Selma is, by how far the story has gone. She is never where you left her. */
function selmaSpot(steps: number): { pos: V3; yaw: number } {
  const spots: { pos: V3; yaw: number }[] = [
    // at the cloakroom, hanging up a coat, her back to the hall
    { pos: [-8.55, 0, -15.2], yaw: HALL.desk.yaw + Math.PI },
    // under the moonbeam, looking up
    { pos: [-2.6, 0, -19.6], yaw: Math.PI * 0.9 },
    { pos: beforeDoor(2, 2.6, 0), yaw: Math.PI },
    { pos: [12.6, 0, -13.2], yaw: Math.atan2(2, -1.6) },
  ]
  return spots[steps % spots.length]
}

function Selma({ steps, memory }: { steps: number; memory: number }) {
  const { pos, yaw } = selmaSpot(steps)
  return (
    <group position={pos} rotation={[0, yaw, 0]}>
      <mesh geometry={visitorGeometry()} scale={[0.92, 0.96, 0.92]} material={surface('felt', { memory, tint: '#2b2a33' })} castShadow />
      {/* hair pinned up with a pencil */}
      <mesh position={[0, 1.66, -0.06]} material={surface('felt', { memory, tint: '#1c1512' })}>
        <sphereGeometry args={[0.075, 10, 8]} />
      </mesh>
      <mesh position={[0.02, 1.68, -0.1]} rotation={[0.4, 0, 1.1]}>
        <cylinderGeometry args={[0.006, 0.006, 0.17, 6]} />
        <meshStandardMaterial color="#d9a531" roughness={0.6} />
      </mesh>
      <ContactShadow position={[0, 0, 0]} size={[0.6, 0.6]} opacity={0.55} />
    </group>
  )
}

/** Four visitors, far, still, from behind. They leave one by one: by the last door the visitor is alone. */
function Visitors({ steps, memory }: { steps: number; memory: number }) {
  const all: { pos: V3; yaw: number }[] = [
    { pos: [3.4, 0, -27.5], yaw: Math.PI * 1.02 },
    { pos: [-9.2, 0, -23.5], yaw: Math.PI * 1.2 },
    { pos: [6.2, 0, -15.5], yaw: Math.PI * 0.62 },
    { pos: [10.4, 0, -22.8], yaw: Math.PI * 0.75 },
  ]
  const n = Math.max(0, 4 - Math.floor(steps / 2))
  return (
    <group>
      {all.slice(0, n).map((v, i) => (
        <group key={i} position={v.pos} rotation={[0, v.yaw, 0]}>
          <Visitor memory={memory} />
          <ContactShadow position={[0, 0, 0]} size={[0.6, 0.6]} opacity={0.5} />
        </group>
      ))}
    </group>
  )
}

// ---------------------------------------------------------------- furniture that tells a life

function Furniture({ memory }: { memory: number }) {
  const bucket = latheGeometry('fire-bucket', [[0, 0], [0.13, 0], [0.16, 0.3], [0.165, 0.31], [0, 0.31]], 16)
  const rungs = useMemo(() => {
    const parts = Array.from({ length: 9 }, (_, i) => new THREE.CylinderGeometry(0.018, 0.018, 0.42, 6).rotateZ(Math.PI / 2).translate(0, 0.3 + i * 0.32, 0))
    const rails = [-0.22, 0.22].map((x) => new THREE.BoxGeometry(0.05, 3.1, 0.07).translate(x, 1.55, 0))
    return mergeAll([...parts, ...rails])
  }, [])
  return (
    <group>
      <LongBench position={[-2.6, 0, -24.2]} yaw={0.3} memory={memory} />
      <LongBench position={[2.8, 0, -12.6]} yaw={-0.2} memory={memory} />
      <ContactShadow position={[-2.6, 0, -24.2]} size={[2.2, 0.6]} />
      <ContactShadow position={[2.8, 0, -12.6]} size={[2.2, 0.6]} />
      <RopeBarrier points={[[-1.6, -30.2], [0, -31], [1.6, -30.2]]} memory={memory} />
      {/* a ladder someone left against a column */}
      <mesh geometry={rungs} position={[9.6, 0, -6.8]} rotation={[0.18, -0.7, 0]} material={surface('walnut', { memory, tint: '#8a6a4a' })} castShadow />
      {/* a forgotten glove on the bench, a fire bucket, a wet-floor sign */}
      <mesh position={[-2.35, 0.47, -24.1]} rotation={[0, 0.8, 0]} material={surface('felt', { memory, tint: '#6b3a2a' })}>
        <boxGeometry args={[0.1, 0.03, 0.2]} />
      </mesh>
      <mesh geometry={bucket} position={[-12.4, 0, -14.6]}>
        <meshStandardMaterial color="#7a2a22" roughness={0.6} metalness={0.2} />
      </mesh>
      <group position={[4.6, 0, -21.4]} rotation={[0, 0.9, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, 0.3, s * 0.1]} rotation={[s * 0.32, 0, 0]}>
            <boxGeometry args={[0.32, 0.62, 0.012]} />
            <meshStandardMaterial color="#c9a43a" roughness={0.7} />
          </mesh>
        ))}
      </group>
      {/* the temporary exhibition: a banner 7 m high beside its opening, three moons inside */}
      <group position={HALL.gallery} rotation={[0, -Math.PI / 2 - 0.45, 0]}>
        <mesh position={[0, 5.2, 0]} material={surface('felt', { memory, tint: '#1d2433' })}>
          <planeGeometry args={[2.2, 7]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <Crescent key={i} position={[0, 7.4 - i * 1.6, 0.05]} phase={0.25 + i * 0.3} size={0.36} glow={0.25} />
        ))}
        <mesh position={[0, 1.5, -1.5]} material={darkMaterial()}>
          <boxGeometry args={[2.8, 3, 0.2]} />
        </mesh>
        <pointLight position={[0, 6, 2.4]} color="#ffcf9a" intensity={28} distance={9} decay={1.6} />
        <pointLight position={[0, 1.6, -0.6]} color="#ffb060" intensity={6} distance={5} decay={2} />
      </group>
    </group>
  )
}

function LongBench({ position, yaw, memory }: { position: V3; yaw: number; memory: number }) {
  const wood = surface('walnut', { memory, tint: '#5e3c26', ao: true })
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <mesh position={[0, 0.44, 0]} material={wood} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.08, 0.46]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.05, 0.2, 0]} material={surface('brass', { memory })}>
          <boxGeometry args={[0.06, 0.4, 0.4]} />
        </mesh>
      ))}
    </group>
  )
}

function mergeAll(list: THREE.BufferGeometry[]) {
  const geos = list.map((g) => (g.index ? g.toNonIndexed() : g))
  let n = 0
  for (const g of geos) n += g.attributes.position.count
  const pos = new Float32Array(n * 3)
  const nor = new Float32Array(n * 3)
  const uv = new Float32Array(n * 2)
  let o = 0
  for (const g of geos) {
    pos.set(g.attributes.position.array as Float32Array, o * 3)
    nor.set(g.attributes.normal.array as Float32Array, o * 3)
    if (g.attributes.uv) uv.set(g.attributes.uv.array as Float32Array, o * 2)
    o += g.attributes.position.count
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return out
}

// ---------------------------------------------------------------- the three great doors

export const wingDoors: Partial<Record<Branch, SynapseHandle | null>> = {}

function WingDoor({ b, p }: { b: Branch; p: Progress }) {
  const d = HALL.doors[b]
  const trial = `salle-${b}` as RoomId
  const memory = Math.max(...ROOMS.filter((r) => r.endsWith(String(b))).map((r) => memoryLevel(p, r)))
  // the crescent: lit = a trial is waiting, full = done, dark = not yet
  const done = p.values[trial as 'salle-1'] === 1
  const waiting = !done && (b !== 3 || (p.values['salle-1'] === 1 && p.values['salle-2'] === 1))
  // light under the door when something behind it can be entered and has not been seen
  const ajar = ROOMS.some((r) => r.endsWith(String(b)) && !remembered(p, r) && memoryLevel(p, r) >= 0.7)
  const frame = surface(d.leaf === 'brass' ? 'concrete' : 'walnut', { memory: Math.max(0.7, memory), tint: d.tint })
  return (
    <group position={d.pos} rotation={[0, d.yaw, 0]}>
      <Synapse ref={(h) => { wingDoors[b] = h }} position={[0, 0, 0.1]} width={2.9} height={5.5} leaf={d.leaf} />
      {/* jambs and a carved lintel, set in a dark recess of the drum */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.75, 2.9, 0]} material={frame} castShadow>
          <boxGeometry args={[0.5, 5.8, 0.7]} />
        </mesh>
      ))}
      <mesh position={[0, 6.05, 0]} material={frame}>
        <boxGeometry args={[4, 0.6, 0.8]} />
      </mesh>
      <mesh position={[0, 3.2, -0.6]} material={darkMaterial()}>
        <boxGeometry args={[4.2, 7, 0.3]} />
      </mesh>
      <mesh position={[0, 0.02, 0.5]} rotation={[-Math.PI / 2, 0, 0]} material={surface('brass', { memory })}>
        <planeGeometry args={[3.4, 0.5]} />
      </mesh>
      <Crescent position={[0, 7.0, 0.3]} phase={done ? 1 : 0.22} size={0.55} glow={done ? 1.1 : waiting ? 0.7 : 0} />
      {ajar && (
        <mesh position={[0, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.6, 0.6]} />
          <meshBasicMaterial color={new THREE.Color('#ffb060').multiplyScalar(0.8)} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      <Plaque position={[2.35, 1.6, 0.4]} title={rooms[trial].wing} text={`${rooms[trial].title}. ${rooms[`passe-${b}` as RoomId].title}. ${rooms[`futur-${b}` as RoomId].title}.`} width={0.62} memory={Math.max(0.7, memory)} />
      <pointLight position={[0, 6.6, 1.6]} color="#ffb862" intensity={waiting || done ? 10 : 3} distance={9} decay={1.8} />
    </group>
  )
}

/** Doors open when the visitor walks up to them, and close behind. */
function DoorDirector() {
  useEffect(
    () =>
      useCamera.subscribe((s, prev) => {
        if (s.shotlist?.space !== 'hall' || s.station === prev.station) return
        for (const b of BRANCHES) {
          const h = wingDoors[b]
          if (!h) continue
          if (s.station === `w${b}`) {
            sfx('door')
            void h.open()
          } else if (prev.station === `w${b}`) h.close()
        }
      }),
    [],
  )
  return null
}

// ---------------------------------------------------------------- the hall

let revealed = false

export function Hall() {
  const p = useProgress((s) => s.p)
  const steps = storySteps(p)
  const forgotten = p.finale === 'forgotten'
  const dawn = p.finale === 'restored'
  const memory = forgotten ? 0.12 : 1
  // the light follows the story: night, the grey of the forgetting, dawn through the oculus
  useEffect(() => {
    const t = setTimeout(() => playCue(dawn ? 'dawn' : forgotten ? 'hall-grey' : 'hall', 1.5), 30)
    return () => clearTimeout(t)
  }, [dawn, forgotten])
  // the first time under the low ceiling, the look climbs by itself: the reveal
  useEffect(() => {
    const t = setTimeout(() => {
      const cam = useCamera.getState()
      if (revealed || cam.frozen || cam.station !== 'hall-1') return
      revealed = true
      cam.goTo('hall-2')
    }, 1800)
    return () => clearTimeout(t)
  }, [])
  return (
    <group>
      <color attach="background" args={['#030305']} />
      <Shell memory={memory} />
      <Columns memory={memory} />
      {!forgotten && <Chandelier />}
      <Oculus dawn={dawn} />
      <Desk memory={memory} lampOn={!forgotten} />
      {!forgotten && <Selma steps={steps} memory={memory} />}
      <Visitors steps={forgotten ? 9 : steps} memory={memory} />
      <Furniture memory={memory} />
      {BRANCHES.map((b) => (
        <WingDoor key={b} b={b} p={p} />
      ))}
      <DoorDirector />
      {/* the warmth that reaches the floor under the chandelier, and a cold fill from the oculus side */}
      <hemisphereLight args={['#2a3350', '#0a0806', 0.32]} />
    </group>
  )
}
