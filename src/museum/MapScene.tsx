// The map of the mind: a glass dome (the grand hall) and three long neural branches with their rooms.
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { doorState, moonPhase, ROOMS, type Branch, type RoomId } from '../core/progress'
import { useProgress } from '../core/store'
import { rooms } from '../content/rooms'
import { Crescent, Door, NeuronVault, amberMaterial, branchAccent, pearlMaterial, taperedTubeGeometry, tubeGeometry, colors, glassMaterial } from '../kit'
import { useMemoryLevel } from '../kit/hooks'
import { CameraRig, setView, useCam } from './CameraRig'
import { DOME, MAP_HOME, POD_RADIUS, branchPath, roomFacing, roomPosition } from './layout'
import { enterRoom } from './navigation'
import { useMapUi } from './mapUi'

function Axon({ b }: { b: Branch }) {
  const pts = useMemo(() => branchPath(b), [b])
  const tube = tubeGeometry(`axon:${b}`, pts, 0.9, 120, 16)
  const rings = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
    return Array.from({ length: 16 }, (_, i) => {
      const t = (i + 0.5) / 16
      const p = curve.getPointAt(t)
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), curve.getTangentAt(t))
      return { p, q }
    })
  }, [pts])
  const memory = useMemoryLevel(`salle-${b}` as RoomId)
  return (
    <group>
      <mesh geometry={tube} material={glassMaterial(memory, 0.6)} renderOrder={2} />
      {rings.map(({ p, q }, i) => (
        <mesh key={i} position={p} quaternion={q} material={pearlMaterial(memory)}>
          <torusGeometry args={[0.95, 0.13, 10, 28]} />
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
        const pts: [number, number, number][] = [
          [Math.cos(a) * r * 0.6, DOME.height * 0.75, Math.sin(a) * r * 0.6],
          [Math.cos(a) * r * 1.1, DOME.height * 1.05, Math.sin(a) * r * 1.1],
          [Math.cos(a + 0.2) * r * 1.6, DOME.height * 1.35 + (i % 3), Math.sin(a + 0.2) * r * 1.6],
        ]
        return { key: i, geo: taperedTubeGeometry(`dendrite:${i}`, pts, 0.35, 0.05, 30), tip: pts[2] }
      }),
    [],
  )
  return (
    <group>
      {list.map((d) => (
        <group key={d.key}>
          <mesh geometry={d.geo} material={pearlMaterial(memory)} />
          <mesh position={d.tip} material={amberMaterial(memory)} scale={0.28}>
            <sphereGeometry args={[1, 16, 16]} />
          </mesh>
        </group>
      ))}
      {/* the spire */}
      <mesh geometry={taperedTubeGeometry('spire', [[0, DOME.height - 0.3, 0], [0, DOME.height + 2, 0], [0, DOME.height + 4.5, 0]], 0.6, 0.04, 20)} material={glassMaterial(memory, 0.8)} />
    </group>
  )
}

function Pod({ id }: { id: RoomId }) {
  const jury = useProgress((s) => s.jury)
  const state = useProgress((s) => doorState(s.p, id, { jury }))
  const memory = useMemoryLevel(id)
  const pos = roomPosition(id)
  const facing = roomFacing(id)
  const room = rooms[id]
  const selected = useMapUi((s) => s.selected === id)
  const accent = branchAccent[room.branch]
  const isTrial = room.kind === 'trial'
  return (
    <group position={pos} rotation={[0, facing, 0]}>
      <NeuronVault radius={POD_RADIUS} height={3.6} ribs={8} memory={memory} accent={accent} dust={false} />
      <Door position={[0, 0, -POD_RADIUS - 0.1]} rotation={[0, Math.PI, 0]} width={1.1} height={2} look={state} memory={memory} />
      {isTrial && <Crescent position={[0, 4.6, -POD_RADIUS + 0.4]} size={0.7} phase={0.18} glow={state === 'open' ? 1 : 0.15} />}
      {state === 'open' && <pointLight position={[0, 1.5, 0]} color={colors.amber} intensity={isTrial ? 8 : 5} distance={7} />}
      <Html position={[0, 5.4, 0]} center zIndexRange={[20, 10]} className="map-pin-wrap">
        <button
          type="button"
          className={`map-pin map-pin--${state}${selected ? ' is-selected' : ''}`}
          onClick={() => useMapUi.getState().select(id)}
          aria-label={`${room.title}${room.year ? `, ${room.year}` : ''}. ${stateLabel(state)}`}
        >
          <span className="map-pin__dot" style={{ background: state === 'open' ? colors.amber : accent }} />
          <span className="map-pin__text">{room.title}</span>
        </button>
      </Html>
    </group>
  )
}

export const stateLabel = (s: string) =>
  s === 'open' ? 'Ouverte' : s === 'ajar' ? 'Entrouverte, de la lumière passe dessous' : s === 'shell' ? 'Vide' : 'Dans l’oubli'

function Hall() {
  const finale = useProgress((s) => s.p.finale)
  const phase = useProgress((s) => moonPhase(s.p))
  const memory = finale === 'forgotten' ? 0.1 : 1
  return (
    <group>
      <NeuronVault radius={DOME.radius} height={DOME.height} ribs={12} memory={memory} />
      <Dendrites memory={memory} />
      <mesh position={[0, DOME.height * 0.55, 0]} material={amberMaterial(finale === 'forgotten' ? 0.1 : 0.4 + phase)} scale={1.1}>
        <icosahedronGeometry args={[1, 4]} />
      </mesh>
      <pointLight position={[0, DOME.height * 0.55, 0]} color={colors.amber} intensity={finale === 'forgotten' ? 2 : 25} distance={18} />
      <Html position={[0, DOME.height + 1.2, 0]} center zIndexRange={[20, 10]}>
        <button type="button" className="map-pin map-pin--hall" onClick={() => useMapUi.getState().select('hall')}>
          <span className="map-pin__dot" style={{ background: colors.amber }} />
          <span className="map-pin__text">Le grand hall</span>
        </button>
      </Html>
    </group>
  )
}

/** The moon: the only light at the start, the progress bar of the whole game. */
function Moon() {
  const phase = useProgress((s) => moonPhase(s.p))
  return (
    <group position={[-30, 34, -60]}>
      <Crescent size={6} phase={phase} glow={0} color="#f3ead8" />
      <directionalLight position={[0, 0, 0]} intensity={0.5 + phase * 1.2} color="#cfdcf0" />
    </group>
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

export function MapScene() {
  useEffect(() => {
    setView(MAP_HOME, { minDistance: 6.5, maxDistance: 95, minPolar: 0.3, maxPolar: 1.38, panRadius: 42, center: [0, 0, 0], drag: 'pan' })
  }, [])
  return (
    <group>
      <color attach="background" args={[colors.night]} />
      <fog attach="fog" args={[colors.night, 45, 140]} />
      <ambientLight intensity={0.18} />
      <CameraRig />
      <Moon />
      <Hall />
      {([1, 2, 3] as Branch[]).map((b) => (
        <Axon key={b} b={b} />
      ))}
      {ROOMS.map((id) => (
        <Pod key={id} id={id} />
      ))}
      <ZoomIntoDoor />
    </group>
  )
}
