// Where everything sits on the map of the mind. One place for positions.
import type { Branch, RoomId } from '../core/progress'

export type V3 = [number, number, number]

export const DOME = { radius: 6.5, height: 9 }
export const POD_RADIUS = 2.4

const BRANCH_ANGLE: Record<Branch, number> = { 1: (205 * Math.PI) / 180, 2: (335 * Math.PI) / 180, 3: (95 * Math.PI) / 180 }
const DIST = { trial: 15, passe: 24.5, futur: 34 }

/** A point on a branch at distance d, with a gentle organic curve. */
export function branchPoint(b: Branch, d: number): V3 {
  const a = BRANCH_ANGLE[b] + Math.sin(d * 0.09 + b) * 0.12
  return [Math.cos(a) * d, 1.2 + Math.sin(d * 0.15 + b) * 0.4, Math.sin(a) * d]
}

export function roomPosition(id: RoomId): V3 {
  const b = Number(id.slice(-1)) as Branch
  const kind = id.startsWith('salle') ? 'trial' : id.startsWith('passe') ? 'passe' : 'futur'
  const p = branchPoint(b, DIST[kind])
  return [p[0], 0, p[2]]
}

/** Points of the axon of a branch, from the dome to the last room. */
export function branchPath(b: Branch): V3[] {
  const pts: V3[] = []
  for (let d = DOME.radius - 0.5; d <= DIST.futur + 0.1; d += 1.5) pts.push(branchPoint(b, d))
  return pts
}

/** The facing of a room on the map: its door looks back towards the dome. */
export function roomFacing(id: RoomId): number {
  const [x, , z] = roomPosition(id)
  return Math.atan2(x, z)
}

export const MAP_HOME = { target: [-3, 3.5, -2] as V3, distance: 46, azimuth: -1.15, polar: 1.12 }
