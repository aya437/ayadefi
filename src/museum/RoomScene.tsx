// Inside a room. TrialRoom and MemoryRoom are the only two room components; rooms are data.
import { Component, useEffect, useState, type ReactNode } from 'react'
import { kindOf, type MemoryId, type RoomId, type TrialId } from '../core/progress'
import type { RoomContext, TrialRoomModule } from '../core/roomContext'
import { rooms } from '../content/rooms'
import { centrepieces } from '../rooms/centrepieces'
import { Crescent, NeuronVault, Plaque, Spotlight, Bench, branchAccent, colors } from '../kit'
import { useMemoryLevel } from '../kit/hooks'

const loaders: Record<TrialId, () => Promise<{ default: TrialRoomModule }>> = {
  'salle-1': () => import('../rooms/salle-1-hasard'),
  'salle-2': () => import('../rooms/salle-2-soupcons'),
  'salle-3': () => import('../rooms/salle-3-casse-site'),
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

/** Shared shell of every room: vault, entrance, furniture, light. */
function Shell({ id, children }: { id: RoomId; children: ReactNode }) {
  const memory = useMemoryLevel(id)
  const room = rooms[id]
  const accent = branchAccent[room.branch]
  return (
    <group>
      <color attach="background" args={[colors.night]} />
      <ambientLight intensity={0.12 + 0.1 * memory} />
      <NeuronVault radius={ROOM_RADIUS} height={7.5} ribs={10} memory={memory} accent={accent} doorAt={0.25}>
        <Plaque position={[2.8, 1.5, 2.4]} rotation={[0, -0.6, 0]} title={room.title} text={[room.wing, room.year].filter(Boolean).join(' · ')} width={1} memory={memory} />
        <Bench position={[1.3, 0, 4.6]} rotation={[0, -0.25, 0]} memory={memory} />
      </NeuronVault>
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
      <Plaque position={[0, 0.85, 1.6]} rotation={[-0.5, 0, 0]} title={room.title} text={room.subtitle} width={0.7} memory={memory} />
    </Shell>
  )
}
