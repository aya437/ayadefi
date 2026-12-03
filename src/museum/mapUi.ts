import { create } from 'zustand'
import type { RoomId } from '../core/progress'
import { flyTo } from './CameraRig'
import { sfx } from '../core/audio'
import { DOME, MAP_HOME, roomFacing, roomPosition } from './layout'

type Selection = RoomId | 'hall' | null

interface MapUi {
  selected: Selection
  select(s: Selection): void
}

export const useMapUi = create<MapUi>((set) => ({
  selected: null,
  select: (s) => {
    set({ selected: s })
    if (s) {
      sfx('whoosh')
      setTimeout(() => sfx('step'), 500)
      setTimeout(() => sfx('step'), 900)
    }
    if (s === 'hall') void flyTo({ target: [0, 2.2, 0], distance: DOME.radius * 0.62, polar: 1.32, azimuth: MAP_HOME.azimuth }, { minDistance: 3 })
    else if (s) {
      const [x, , z] = roomPosition(s)
      void flyTo({ target: [x, 1.5, z], distance: 15, azimuth: roomFacing(s) + Math.PI, polar: 1.1 })
    }
  },
}))
