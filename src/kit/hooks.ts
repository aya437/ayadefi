// Shared hooks for rooms and museum.
import { useEffect } from 'react'
import { memoryLevel, type RoomId } from '../core/progress'
import { useProgress, useSettings } from '../core/store'
import { sfx, type Sfx } from '../core/audio'

/** 0 = forgotten, 1 = alive. Drives colour, dust, light and cracks of a room. */
export function useMemoryLevel(id: RoomId): number {
  const jury = useProgress((s) => s.jury)
  return useProgress((s) => memoryLevel(s.p, id, { jury }))
}

export function useSettingsValue<K extends keyof ReturnType<typeof useSettings.getState>>(key: K) {
  return useSettings((s) => s[key])
}

/** Play a synthesized sound effect (silent when sound is off). */
export const useSound = () => (kind: Sfx) => sfx(kind)

/** Runs `fn` every `ms` while mounted, cleaned up on leave. */
export function useInterval(fn: () => void, ms: number | null) {
  useEffect(() => {
    if (ms === null) return
    const id = setInterval(fn, ms)
    return () => clearInterval(id)
  }, [fn, ms])
}
