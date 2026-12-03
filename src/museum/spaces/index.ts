// Every space of the site: its scene, its shots, its light. The SpaceManager shows one at a time.
import type { ComponentType } from 'react'
import { BRANCHES, ROOMS, type Branch, type RoomId } from '../../core/progress'
import { rooms } from '../../content/rooms'
import { HALL, beforeDoor } from './hall'
import type { Shotlist, Station, Vec3 } from '../camera/types'
import { axoneStations } from './axone'

export type SpaceId = 'exterior' | 'hall' | 'axone' | 'kit' | 'atmosphere' | RoomId

export interface Space {
  id: SpaceId
  shotlist: () => Shotlist
  /** light cue played on arrival */
  light: string
  /** room tone (prompt 12) */
  sound?: string
  /** the axone is attached at the origin, heading −Z: arrivals walk out of it */
  entrance: boolean
  /** the colour that reaches into the end of the passage */
  color: string
}

/** Where the visitor came from: back from a room, the hall starts at that wing's door. */
export const spaceMemory: { previous: SpaceId | null } = { previous: null }

/** CINEMA D: the grand hall. HALL-1 under the low ceiling, the reveal, the desk, the centre, the three doors, the gallery. */
function hallShots(): Shotlist {
  const st = (id: string, eye: Vec3, look: Vec3, lens: number, label: string, next: Station['next'] = []): Station => ({ id, eye, look, lens, next, label, headroom: { yaw: 28, pitch: 14 } })
  const wing = (b: Branch): Station => {
    const n = HALL.doors[b]
    return st(`w${b}`, beforeDoor(b, 7), [n.pos[0], 3.7, n.pos[2]], 35, rooms[`salle-${b}` as RoomId].wing, [
      { to: 'centre' },
      ...BRANCHES.filter((o) => o !== b).map((o) => ({ to: `w${o}`, via: [[0.4, 1.6, -21] as Vec3] })),
    ])
  }
  const stations: Station[] = [
    st('hall-1', [0, 1.6, -3.2], [0, 2.2, -19], 35, 'Le vestibule', [{ to: 'hall-2', ease: 'reveal', seconds: 4.5 }]),
    st('hall-2', [0, 1.6, -8], [0, 11, -22], 24, 'La salle des Pas perdus', [{ to: 'centre' }, { to: 'desk' }, { to: 'hall-1' }]),
    st('desk', [-4.2, 1.6, -11], [-7.8, 1.35, -13.4], 40, 'L’accueil', [{ to: 'centre', via: [[-5.4, 1.6, -17.5]] }, { to: 'hall-2' }]),
    st('centre', [0.8, 1.6, -19], [0, 3.2, -34], 28, 'Sous le lustre', [{ to: 'w2' }, { to: 'w1' }, { to: 'w3' }, { to: 'desk', via: [[-5.4, 1.6, -17.5]] }, { to: 'gallery' }, { to: 'hall-2' }]),
    wing(1),
    wing(2),
    wing(3),
    st('gallery', [9.5, 1.6, -13], [15, 3, -12], 35, 'L’exposition', [{ to: 'centre' }, { to: 'hall-2' }]),
  ]
  const from = spaceMemory.previous
  const back = from && from !== 'hall' && (ROOMS as string[]).includes(from) ? (`w${from.slice(-1)}` as const) : null
  if (back) {
    // arriving from a wing's door, facing the chandelier
    const b = Number(back.slice(1)) as Branch
    stations.push(st('back', beforeDoor(b, 1.2), [0, 9, -19], 28, rooms[`salle-${b}` as RoomId].wing, [{ to: 'centre' }, { to: back }]))
  }
  return { space: 'hall', start: back ? 'back' : 'hall-1', stations }
}

/** Rooms (temporary sets, replaced room by room): entrance at the origin, the room centred at z = −7. */
export const ROOM_CENTER: Vec3 = [0, 0, -7]
function roomShots(id: RoomId): Shotlist {
  const c = ROOM_CENTER
  const st = (sid: string, eye: Vec3, look: Vec3, lens: number, label: string): Station => ({ id: sid, eye, look, lens, next: [], label })
  const list = [
    st('in', [0, 1.6, -1.2], [0, 1.4, c[2]], 28, 'L’entrée'),
    st('scene', [0, 1.6, c[2] + 3.6], [0, 1.15, c[2]], 35, 'La scène'),
    st('left', [-2.6, 1.6, c[2] + 2.2], [-3.6, 1.2, c[2] - 1.2], 35, 'Le côté gauche'),
    st('right', [2.6, 1.6, c[2] + 2.2], [3.6, 1.2, c[2] - 1.2], 35, 'Le côté droit'),
  ]
  list[0].next = [{ to: 'scene' }]
  list[1].next = [{ to: 'left' }, { to: 'right' }, { to: 'in' }]
  list[2].next = [{ to: 'scene' }, { to: 'right', via: [[0, 1.6, c[2] + 3]] }]
  list[3].next = [{ to: 'scene' }, { to: 'left', via: [[0, 1.6, c[2] + 3]] }]
  return { space: id, start: 'scene', stations: list }
}

const WING_COLOR = { 1: '#ffb07a', 2: '#9fd6c6', 3: '#c9b8f0' } as const

/** CINEMA C: the causeway and the façade. EXT-0 is high above, for the prologue's descent. */
function exteriorShots(): Shotlist {
  const z = (v: number) => v
  return {
    space: 'exterior',
    start: 'ext-1',
    stations: [
      { id: 'ext-0', eye: [-1.2, 38, 30], look: [0.5, 13, -88], lens: 28, next: [{ to: 'ext-1', ease: 'reveal', seconds: 9 }], arrival: 'still' },
      { id: 'ext-1', eye: [-1.2, 1.1, 4], look: [0.5, 13, -88], lens: 28, next: [{ to: 'ext-2', ease: 'reveal', seconds: 7, via: [[-0.6, 1.6, -12]] }], arrival: 'still', label: 'La chaussée' },
      { id: 'ext-2', eye: [0.6, 1.6, z(-30)], look: [0, 9, -88], lens: 28, next: [{ to: 'ext-3' }], label: 'Le dôme' },
      { id: 'ext-3', eye: [0.4, 1.6, -47], look: [0, 4.2, -66], lens: 32, next: [{ to: 'door', ease: 'heavy' }], label: 'La porte' },
      { id: 'door', eye: [0, 1.65, -57.5], look: [0, 2.5, -66], lens: 35, next: [], label: 'Le seuil' },
    ],
  }
}

export const SPACES: Record<SpaceId, Space> = {
  exterior: { id: 'exterior', shotlist: exteriorShots, light: 'exterior', entrance: false, color: '#ffb95a' },
  hall: { id: 'hall', shotlist: hallShots, light: 'hall', entrance: false, color: '#ffb95a' },
  axone: { id: 'axone', shotlist: () => ({ space: 'axone', start: 'in', stations: axoneStations() }), light: 'axone', entrance: true, color: '#ffb95a' },
  kit: {
    id: 'kit',
    shotlist: () => ({
      space: 'kit',
      start: 'set',
      stations: [
        { id: 'set', eye: [1.2, 1.55, 4.6], look: [-0.3, 1.0, 0], lens: 35, next: [{ to: 'close' }] },
        { id: 'close', eye: [0.4, 1.35, 2.0], look: [-0.6, 1.0, 0], lens: 50, next: [{ to: 'set' }] },
      ],
    }),
    light: 'kit',
    entrance: false,
    color: '#ffb95a',
  },
  atmosphere: {
    id: 'atmosphere',
    shotlist: () => ({
      space: 'atmosphere',
      start: 'study',
      stations: [
        { id: 'study', eye: [1.4, 1.6, 4.2], look: [-0.2, 2.2, -2.6], lens: 28, next: [{ to: 'up' }] },
        { id: 'up', eye: [0.9, 1.5, 1.2], look: [0, 5.5, -3], lens: 24, next: [{ to: 'study' }] },
      ],
    }),
    light: 'brain',
    entrance: false,
    color: '#ffb95a',
  },
  ...(Object.fromEntries(
    ROOMS.map((id) => [id, { id, shotlist: () => roomShots(id), light: 'night', entrance: true, color: WING_COLOR[rooms[id].branch] }]),
  ) as Record<RoomId, Space>),
}

export type SpaceComponent = ComponentType<{ id: SpaceId }>
