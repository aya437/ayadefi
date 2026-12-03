// Story shots on the same camera: stations with times, light and sound cues. Skippable; free look stays at 50 %.
import { useCamera, walkTo } from './store'
import { playCue } from '../../kit/three/light'

export interface Beat {
  /** station to walk to (in the current shotlist) */
  station?: string
  /** wait this long after arriving, seconds */
  hold?: number
  light?: string
  /** any side effect: a sound, a line, a door */
  run?: () => void | Promise<void>
}

let skipped = false
export const skipSequence = () => {
  skipped = true
}

/** Plays beats in order. Reduced motion: the camera cuts, holds are shortened. Returns false if skipped. */
export async function playSequence(beats: Beat[]) {
  skipped = false
  const cut = useCamera.getState().cut
  for (const b of beats) {
    if (skipped) break
    if (b.light) playCue(b.light)
    if (b.run) await b.run()
    if (b.station) await walkTo(b.station)
    if (b.hold) await new Promise((r) => setTimeout(r, (cut ? 0.5 : 1) * b.hold! * 1000))
  }
  return !skipped
}
