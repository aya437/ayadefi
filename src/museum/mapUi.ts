import { create } from 'zustand'
import type { RoomId } from '../core/progress'
import { flyTo } from './CameraRig'
import { DOME, roomFacing, roomPosition } from './layout'

type Selection = RoomId | 'hall' | null

interface MapUi {
  selected: Selection
  select(s: Selection): void
}

export const useMapUi = create<MapUi>((set) => ({
  selected: null,
  select: (s) => {
    set({ selected: s })
    if (s === 'hall') void flyTo({ target: [0, 3, 0], distance: DOME.radius * 3.2, polar: 1.1 })
    else if (s) {
      const [x, , z] = roomPosition(s)
      void flyTo({ target: [x, 1.5, z], distance: 15, azimuth: roomFacing(s) + Math.PI, polar: 1.1 })
    }
  },
}))
