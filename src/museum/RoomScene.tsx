// Inside a room. TrialRoom and MemoryRoom are the only two room components; rooms are data.
import { Html } from '@react-three/drei'
import { Component, useEffect, useState, type ReactNode } from 'react'
import { kindOf, type MemoryId, type RoomId, type TrialId } from '../core/progress'
import type { RoomContext, TrialRoomModule } from '../core/roomContext'
import { rooms } from '../content/rooms'
import { centrepieces } from '../rooms/centrepieces'
import { Crescent, NeuronVault, Plaque, Spotlight, Bench, Visitor, branchAccent, colors } from '../kit'
import { useMemoryLevel } from '../kit/hooks'
import { CameraRig, flyTo, setView, type CamGoal } from './CameraRig'

const loaders: Record<TrialId, () => Promise<{ default: TrialRoomModule }>> = {
  'salle-1': () => import('../rooms/salle-1-hasard'),
  'salle-2': () => import('../rooms/salle-2-soupcons'),
  'salle-3': () => import('../rooms/salle-3-veilleur'),
}
const cache = new Map<TrialId, Promise<TrialRoomModule>>()

export function loadTrial(id: TrialId) {
  let p = cache.get(id)
  if (!p) {
    p = loaders[id]().then((m) => m.default)
    p.catch(() => cache.delete(id))
    cache.set(id, p)
  }
  return p
}

/** Loads a team room. `error` = the room is broken: show "Salle en restauration". */
export function useTrialModule(id: RoomId | null) {
  const [state, setState] = useState<{ id: RoomId | null; mod: TrialRoomModule | null; error: boolean }>({ id: null, mod: null, error: false })
  useEffect(() => {
    if (!id || kindOf(id) !== 'trial') return
    let alive = true
    loadTrial(id as TrialId)
      .then((mod) => alive && setState({ id, mod, error: false }))
      .catch(() => alive && setState({ id, mod: null, error: true }))
    return () => {
      alive = false
    }
  }, [id])
  return state.id === id ? state : { id, mod: null, error: false }
}

/** A broken room must never break the museum. */
export class RoomBoundary extends Component<{ children: ReactNode; fallback: ReactNode; resetKey: string }, { broken: boolean; key: string }> {
  state = { broken: false, key: this.props.resetKey }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  static getDerivedStateFromProps(p: { resetKey: string }, s: { key: string }) {
    return p.resetKey !== s.key ? { broken: false, key: p.resetKey } : null
  }
  componentDidCatch(e: unknown) {
    console.error('[room] broken, showing "Salle en restauration"', e)
  }
  render() {
    return this.state.broken ? this.props.fallback : this.props.children
  }
}

const ROOM_RADIUS = 7

/** Viewpoints inside a room, reached with the floor arrows. */
export const viewpoints: { label: string; goal: CamGoal }[] = [
  { label: 'La scène', goal: { target: [0, 1.3, 0], distance: 5.2, azimuth: 0, polar: 1.25 } },
  { label: 'Le côté gauche', goal: { target: [-3, 1.3, 0], distance: 3.4, azimuth: -0.7, polar: 1.3 } },
  { label: 'Le côté droit', goal: { target: [3, 1.3, 0], distance: 3.4, azimuth: 0.7, polar: 1.3 } },
]

const ROOM_LIMITS = { minDistance: 1.6, maxDistance: ROOM_RADIUS - 1.4, minPolar: 0.55, maxPolar: 1.48, panRadius: 3.5, center: [0, 0, 0] as [number, number, number], drag: 'orbit' as const }

function RoomCamera({ id }: { id: RoomId }) {
  useEffect(() => {
    setView({ ...viewpoints[0].goal, distance: ROOM_LIMITS.maxDistance }, ROOM_LIMITS)
    void flyTo(viewpoints[0].goal)
  }, [id])
  return <CameraRig />
}

function FloorArrows() {
  return (
    <>
      {viewpoints.map((v, i) => (
        <Html key={v.label} position={[v.goal.target[0], 0.05, v.goal.target[2] + (i === 0 ? 2.6 : 1.2)]} center zIndexRange={[20, 10]}>
          <button type="button" className="floor-arrow" onClick={() => void flyTo(v.goal, ROOM_LIMITS)} aria-label={`Aller vers ${v.label.toLowerCase()}`}>
            <svg viewBox="0 0 64 34" aria-hidden="true"><path d="M32 3 61 24 50 31 32 18 14 31 3 24Z" /></svg>
          </button>
        </Html>
      ))}
    </>
  )
}

/** Shared shell of every room: vault, entrance, furniture, light. */
function Shell({ id, children }: { id: RoomId; children: ReactNode }) {
  const memory = useMemoryLevel(id)
  const room = rooms[id]
  const accent = branchAccent[room.branch]
  return (
    <group>
      <color attach="background" args={[colors.night]} />
      <fog attach="fog" args={[colors.night, 10, 28]} />
      <ambientLight intensity={0.12 + 0.1 * memory} />
      <NeuronVault radius={ROOM_RADIUS} height={7.5} ribs={10} memory={memory} accent={accent}>
        <Plaque position={[2.8, 1.5, 2.4]} rotation={[0, -0.6, 0]} title={room.title} text={[room.subtitle, room.label ?? '', room.year].filter(Boolean).join(' · ')} width={1} memory={memory} />
        <Bench position={[0, 0, 4.4]} memory={memory} />
        <Visitor position={[-4.6, 0, 2.2]} rotation={[0, 2.2, 0]} memory={memory} />
      </NeuronVault>
      <RoomCamera id={id} />
      <FloorArrows />
      {children}
    </group>
  )
}

export function TrialRoom3D({ id, mod, ctx }: { id: TrialId; mod: TrialRoomModule | null; ctx: RoomContext }) {
  const Scene = mod?.Scene
  return (
    <Shell id={id}>
      {/* the large crescent light above the door */}
      <Crescent position={[0, 4.4, -ROOM_RADIUS + 0.5]} size={0.9} phase={ctx.unlock ? 0.5 : 0.18} glow={1} />
      {Scene && (
        <RoomBoundary resetKey={id} fallback={null}>
          <Scene ctx={ctx} />
        </RoomBoundary>
      )}
    </Shell>
  )
}

export function MemoryRoom3D({ id }: { id: MemoryId }) {
  const memory = useMemoryLevel(id)
  const Piece = centrepieces[id]
  const room = rooms[id]
  return (
    <Shell id={id}>
      <Piece memory={memory} />
      <Spotlight position={[0, 6.2, 0.5]} target={[0, 1, 0]} intensity={20 + 30 * memory} angle={0.4} />
      <Plaque position={[0, 0.85, 1.6]} rotation={[-0.5, 0, 0]} title={room.title} text={room.label === 'Réel' ? 'Réel' : 'Imaginé'} width={0.7} memory={memory} />
    </Shell>
  )
}
