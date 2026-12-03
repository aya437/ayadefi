import { create } from 'zustand'
import type { RoomId } from '../core/progress'
import { sfx } from '../core/audio'
import { useCamera } from './camera/store'

type Selection = RoomId | 'hall' | null

interface MapUi {
  selected: Selection
  select(s: Selection): void
}

/** Choosing a place walks the camera to its station (temporary hall, replaced in prompt 04). */
export const useMapUi = create<MapUi>((set) => ({
  selected: null,
  select: (s) => {
    set({ selected: s })
    if (s) sfx('step')
    const cam = useCamera.getState()
    if (cam.shotlist?.space !== 'hall') return
    cam.goTo(s === 'hall' ? 'hall' : s ? `door-${s}` : 'home')
  },
}))
