// The map of the mind: a glass dome (the grand hall) and three long neural branches with their rooms.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { doorState, moonPhase, ROOMS, type Branch, type RoomId } from '../core/progress'
import { useProgress } from '../core/store'
import { rooms } from '../content/rooms'
import { Crescent, Door, Instanced, NeuronVault, amberMaterial, branchAccent, colors, glassMaterial, latheGeometry, pearlMaterial, taperedTubeGeometry, tubeGeometry } from '../kit'
import { useRoomMemory, useStory } from './story'
import { CameraRig, setView, useCam } from './CameraRig'
import { DOME, MAP_HOME, POD_RADIUS, branchPath, roomFacing, roomPosition } from './layout'
import { enterRoom } from './navigation'
import { useMapUi } from './mapUi'
import { HallInterior } from './HallInterior'

const AXON_R = 1.25

/** A branch is a long glass gallery with pearl rib rings and small exhibits inside, like the reference. */
function Axon({ b }: { b: Branch }) {
  const pts = useMemo(() => branchPath(b), [b])
  const tube = tubeGeometry(`axon:${b}`, pts, AXON_R, 160, 20)
  const memory = useRoomMemory(`salle-${b}` as RoomId)
  const { rings, floor, plinths } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
    const rings = Array.from({ length: 11 }, (_, i) => {
      const t = (i + 0.5) / 11
      const p = curve.getPointAt(t)
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangentAt(t))
      return { p, q }
    })
    const floorPts = pts.map(([x, y, z]) => [x, y - AXON_R * 0.72, z] as [number, number, number])
    const plinths = Array.from({ length: 30 }, (_, i) => {
      const t = (i + 0.3) / 30
      const p = curve.getPointAt(t)
      const side = i % 2 ? 0.55 : -0.55
      const n = new THREE.Vector3().crossVectors(curve.getTangentAt(t), new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(side)
      return [p.x + n.x, p.y - AXON_R * 0.72, p.z + n.z] as [number, number, number]
    })
    return { rings, floor: tubeGeometry(`axon-floor:${b}`, floorPts, 0.06, 120, 4), plinths }
  }, [pts, b])
  return (
    <group>
      <mesh geometry={tube} material={glassMaterial(memory, 0.55)} renderOrder={2} />
      <mesh geometry={floor} material={memory > 0.5 ? amberMaterial(0.5) : pearlMaterial(memory)} />
      <Instanced geometry={latheGeometry('mini-plinth', [[0, 0], [0.12, 0], [0.1, 0.3], [0.13, 0.33], [0, 0.33]], 10)} material={pearlMaterial(memory)} positions={plinths} />
      {rings.map(({ p, q }, i) => (
        <mesh key={i} position={p} quaternion={q} scale={[1, 1, 2.6]} material={pearlMaterial(memory)}>
          <torusGeometry args={[AXON_R + 0.08, 0.2, 14, 40]} />
        </mesh>
      ))}
    </group>
  )
}

/** Dendrites reaching out of the dome, ending in small amber lights. */
function Dendrites({ memory }: { memory: number }) {
  const list = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 + 0.3
        const r = DOME.radius * 0.7
        const lift = (i % 3) * 1.2
        const pts: [number, number, number][] = [
          [Math.cos(a) * r * 0.55, DOME.height * 0.72, Math.sin(a) * r * 0.55],
          [Math.cos(a) * r * 1.05, DOME.height * 0.98 + lift * 0.3, Math.sin(a) * r * 1.05],
          [Math.cos(a + 0.15) * r * 1.5, DOME.height * 1.25 + lift, Math.sin(a + 0.15) * r * 1.5],
          [Math.cos(a + 0.25) * r * 1.75, DOME.height * 1.5 + lift, Math.sin(a + 0.25) * r * 1.75],
        ]
        return { key: i, geo: taperedTubeGeometry(`dendrite:${i}`, pts, 0.42, 0.04, 36), tip: pts[3] }
      }),
    [],
  )
  return (
    <group>
      {list.map((d) => (
        <group key={d.key}>
          <mesh geometry={d.geo} material={glassMaterial(memory, 0.9)} />
          <mesh position={d.tip} material={memory > 0.3 ? amberMaterial(1.2) : pearlMaterial(memory)} scale={0.3}>
            <sphereGeometry args={[1, 20, 20]} />
          </mesh>
        </group>
      ))}
      {/* the spire */}
      <mesh geometry={taperedTubeGeometry('spire', [[0, DOME.height - 0.4, 0], [0, DOME.height + 2.5, 0], [0.1, DOME.height + 5.5, 0]], 0.9, 0.03, 24)} material={glassMaterial(memory, 1)} />
    </group>
  )
}

function Pod({ id }: { id: RoomId }) {
  const jury = useProgress((s) => s.jury)
  const state = useProgress((s) => doorState(s.p, id, { jury }))
  const memory = useRoomMemory(id)
  const pos = roomPosition(id)
  const facing = roomFacing(id)
  const room = rooms[id]
  const accent = branchAccent[room.branch]
  const isTrial = room.kind === 'trial'
  const lit = state === 'open'
  return (
    <group position={pos} rotation={[0, facing, 0]}>
      <NeuronVault radius={POD_RADIUS} height={3.8} ribs={8} memory={memory} accent={accent} dust={false} />
      <Door position={[0, 0, -POD_RADIUS - 0.1]} rotation={[0, Math.PI, 0]} width={1.1} height={2} look={state} memory={memory} />
      {isTrial && <Crescent position={[0, 5, -POD_RADIUS + 0.6]} size={0.75} phase={0.18} glow={lit ? 1.2 : 0.12} />}
      {lit && <pointLight position={[0, 1.6, 0]} color={colors.amber} intensity={isTrial ? 10 : 6} distance={8} />}
      {state === 'ajar' && <pointLight position={[0, 0.2, -POD_RADIUS - 0.4]} color={colors.amber} intensity={2} distance={3} />}
    </group>
  )
}

/** The grand hall seen from outside: dome, spire, dendrites, the great door, the heart of memory inside. */
function Hall() {
  const finale = useProgress((s) => s.p.finale)
  const oubli = useStory((s) => s.oubli)
  const memory = oubli ? Math.max(0.08, oubli.lit.length / 9) : finale === 'forgotten' ? 0.08 : 1
  const doorA = MAP_HOME.azimuth
  return (
    <group>
      <NeuronVault radius={DOME.radius} height={DOME.height} ribs={14} memory={memory} door={false} ribRadius={0.55}>
        <HallInterior memory={memory} />
      </NeuronVault>
      <Dendrites memory={memory} />
      <group position={[Math.sin(doorA) * (DOME.radius + 0.1), 0, Math.cos(doorA) * (DOME.radius + 0.1)]} rotation={[0, doorA, 0]}>
        <Door width={2} height={3.6} look={finale === 'forgotten' ? 'locked' : 'open'} memory={memory} />
      </group>
    </group>
  )
}

/** The moon: the only light at the start, and the progress bar of the whole game. */
function Moon() {
  const phase = useProgress((s) => moonPhase(s.p))
  return (
    <group position={[60, 34, -38]}>
      <Crescent size={7} phase={phase} glow={0} color="#f3ead8" />
      <directionalLight intensity={0.4 + phase * 1.1} color="#cfdcf0" position={[0, 0, 0]} />
    </group>
  )
}

function Stars({ frozen }: { frozen?: boolean }) {
  const ref = useRef<THREE.Points>(null)
  const geom = useMemo(() => {
    const n = 900
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      const u = Math.random() * 2 - 1
      const a = Math.random() * Math.PI * 2
      const r = 170
      const s = Math.sqrt(1 - u * u)
      pos.set([Math.cos(a) * s * r, Math.abs(u) * r * 0.8 - 20, Math.sin(a) * s * r], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])
  useFrame((_, dt) => {
    if (ref.current && !frozen) ref.current.rotation.y += dt * 0.003
  })
  return (
    <points ref={ref} geometry={geom}>
      <pointsMaterial size={0.55} color="#9fb6d6" transparent opacity={0.55} sizeAttenuation fog={false} />
    </points>
  )
}

/** Other minds, far and blurred in the fog. */
function GhostNeurons() {
  const shell = latheGeometry('ghost', [[0.01, 7], [2, 6.4], [3.6, 4.6], [4.4, 2], [4.6, 0], [0.01, 0]], 24)
  return (
    <group>
      {[[-70, -6, -60, 1.3], [55, -10, -85, 0.9], [-20, -14, -110, 0.8]].map(([x, y, z, s], i) => (
        <group key={i} position={[x, y, z]} scale={s}>
          <mesh geometry={shell} material={glassMaterial(0.3, 0.35)} />
          <mesh geometry={tubeGeometry(`ghost-axon:${i}`, [[0, 1, 0], [9, 0, 3], [20, -2, 2], [32, 1, 6]], 0.9, 40, 10)} material={glassMaterial(0.3, 0.3)} />
        </group>
      ))}
    </group>
  )
}

/** The unlock pulse: a light leaving the trial room and running to the memory doors. */
function Pulse() {
  const trial = useStory((s) => s.pulse?.trial)
  const ref = useRef<THREE.Group>(null)
  const curve = useMemo(() => {
    if (!trial) return null
    const b = Number(trial.slice(-1)) as Branch
    const all = branchPath(b)
    const [tx, , tz] = roomPosition(trial)
    const [fx, , fz] = roomPosition(`futur-${b}` as RoomId)
    const near = (x: number, z: number) => all.reduce((best, p, i) => (Math.hypot(p[0] - x, p[2] - z) < Math.hypot(all[best][0] - x, all[best][2] - z) ? i : best), 0)
    const pts = all.slice(near(tx, tz), near(fx, fz) + 1)
    return new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])))
  }, [trial])
  useFrame(() => {
    const t = useStory.getState().pulse?.t ?? 0
    if (ref.current && curve) ref.current.position.copy(curve.getPointAt(Math.min(1, t)))
  })
  if (!trial || !curve) return null
  return (
    <group ref={ref}>
      <mesh material={amberMaterial(3)} scale={0.45}>
        <sphereGeometry args={[1, 20, 20]} />
      </mesh>
      <pointLight color={colors.amber} intensity={30} distance={14} />
    </group>
  )
}

/** The visitor's sentence becomes a star in the sky of the museum. */
function WishStar() {
  const wish = useProgress((s) => s.p.wish)
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (ref.current) ref.current.scale.setScalar(0.6 + Math.sin(clock.elapsedTime * 1.3) * 0.08)
  })
  if (!wish) return null
  return (
    <mesh ref={ref} position={[18, 30, -20]} material={amberMaterial(2.5)}>
      <icosahedronGeometry args={[1, 2]} />
    </mesh>
  )
}

/** Zooming into a selected door enters the room. */
function ZoomIntoDoor() {
  useFrame(() => {
    const { goal, flying } = useCam.getState()
    const sel = useMapUi.getState().selected
    if (flying || !sel || sel === 'hall' || goal.distance > 7.2) return
    const [x, , z] = roomPosition(sel)
    if (Math.hypot(goal.target[0] - x, goal.target[2] - z) < 5) {
      useMapUi.getState().select(null)
      enterRoom(sel)
    }
  })
  return null
}

export const stateLabel = (s: string) =>
  s === 'open' ? 'Ouverte' : s === 'ajar' ? 'Entrouverte, de la lumière passe dessous' : s === 'shell' ? 'Vide' : 'Dans l’oubli'

export const MAP_LIMITS = { minDistance: 6.5, maxDistance: 95, minPolar: 0.3, maxPolar: 1.38, panRadius: 42, center: [0, 0, 0] as [number, number, number], drag: 'pan' as const }

export function MapScene({ capture = false }: { capture?: boolean }) {
  useEffect(() => {
    // portrait screens see less width: step back so the three branches stay in view
    const aspect = window.innerWidth / window.innerHeight
    setView({ ...MAP_HOME, distance: MAP_HOME.distance * (aspect < 1 ? 1.9 : 1) }, MAP_LIMITS)
  }, [])
  return (
    <group>
      <color attach="background" args={[colors.night]} />
      <fog attach="fog" args={[colors.night, 55, 160]} />
      <ambientLight intensity={0.15} />
      <hemisphereLight args={['#33507a', colors.night, 0.35]} />
      <CameraRig frozen={capture} />
      <Moon />
      <Stars frozen={capture} />
      <GhostNeurons />
      <Hall />
      {([1, 2, 3] as Branch[]).map((b) => (
        <Axon key={b} b={b} />
      ))}
      {ROOMS.map((id) => (
        <Pod key={id} id={id} />
      ))}
      <Pulse />
      <WishStar />
      {!capture && <ZoomIntoDoor />}
    </group>
  )
}
