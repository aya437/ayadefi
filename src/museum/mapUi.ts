import { create } from 'zustand'
import type { RoomId } from '../core/progress'
import { sfx } from '../core/audio'
import { useCamera } from './camera/store'

type Selection = RoomId | 'hall' | null

interface MapUi {
  selected: Selection
  select(s: Selection): void
}

/** Choosing a place walks the visitor to it: a room to its wing's door, the hall to the exhibition. */
export const useMapUi = create<MapUi>((set) => ({
  selected: null,
  select: (s) => {
    set({ selected: s })
    if (s) sfx('step')
    const cam = useCamera.getState()
    if (cam.shotlist?.space !== 'hall' || !s) return
    cam.goTo(s === 'hall' ? 'gallery' : `w${s.slice(-1)}`)
  },
}))
