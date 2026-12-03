// Every space of the site: its scene, its shots, its light. The SpaceManager shows one at a time.
import type { ComponentType } from 'react'
import { ROOMS, type RoomId } from '../../core/progress'
import { rooms } from '../../content/rooms'
import { DOME, MAP_HOME, roomFacing, roomPosition } from '../layout'
import type { Shotlist, Station, Vec3 } from '../camera/types'
import { axoneStations } from './axone'

export type SpaceId = 'hall' | 'axone' | 'kit' | 'atmosphere' | RoomId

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

/** A station seen from an old orbit description (the temporary map, replaced in prompts 03 and 04). */
function orbit(id: string, target: Vec3, distance: number, azimuth: number, polar: number, lens = 35): Station {
  const s = Math.sin(polar)
  return {
    id,
    eye: [target[0] + distance * s * Math.sin(azimuth), target[1] + distance * Math.cos(polar), target[2] + distance * s * Math.cos(azimuth)],
    look: target,
    lens,
    next: [],
    headroom: { yaw: 25, pitch: 12 },
  }
}

function hallShots(): Shotlist {
  const home = orbit('home', MAP_HOME.target, MAP_HOME.distance, MAP_HOME.azimuth, MAP_HOME.polar, 30)
  home.label = 'Le musée'
  const inside = orbit('hall', [0, 2.2, 0], DOME.radius * 0.62, MAP_HOME.azimuth, 1.32, 28)
  inside.label = 'La salle des Pas perdus'
  const doors = ROOMS.map((r) => {
    const [x, , z] = roomPosition(r)
    const st = orbit(`door-${r}`, [x, 1.5, z], 15, roomFacing(r) + Math.PI, 1.1, 35)
    st.label = rooms[r].title
    st.next = [{ to: 'home', ease: 'drift' }]
    return st
  })
  home.next = [{ to: 'hall', ease: 'drift' }, ...doors.map((d) => ({ to: d.id, ease: 'drift' as const }))]
  inside.next = [{ to: 'home', ease: 'drift' }]
  return { space: 'hall', start: 'home', stations: [home, inside, ...doors] }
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

export const SPACES: Record<SpaceId, Space> = {
  hall: { id: 'hall', shotlist: hallShots, light: 'night', entrance: false, color: '#ffb95a' },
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
