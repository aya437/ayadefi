// MemoryGlitch: the one director of every forgetting effect (3D post shader, CSS, sound).
// Intensity 0..1 and four named scenes. Safety: no flashes, no strobing; reduced effects = slow fades.
import { setHeartLevel } from '../core/audio'
import { useSettings } from '../core/store'
import { useUi, type GlitchScene } from '../core/ui'

let timer: number | null = null

function apply(scene: GlitchScene | null, intensity: number) {
  const root = document.documentElement
  root.dataset.glitch = scene ?? ''
  root.style.setProperty('--glitch', String(intensity))
  useUi.getState().set({ glitch: scene ? { scene, intensity } : null })
}

/** Plays a scene for `ms` with a smooth rise and fall of intensity. Returns when finished. */
export function playGlitch(scene: GlitchScene, ms: number, peak = 1): Promise<void> {
  const reduced = useSettings.getState().reducedEffects
  const top = reduced ? Math.min(peak, 0.35) : peak
  if (timer !== null) cancelAnimationFrame(timer)
  const t0 = performance.now()
  return new Promise((resolve) => {
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms)
      // rise 20%, hold, fall 25%
      const k = t < 0.2 ? t / 0.2 : t > 0.75 ? (1 - t) / 0.25 : 1
      apply(scene, top * k)
      if (t < 1) timer = requestAnimationFrame(step)
      else {
        timer = null
        apply(null, 0)
        resolve()
      }
    }
    timer = requestAnimationFrame(step)
  })
}

/** Holds a scene at a fixed intensity until `releaseGlitch` (used by the Grand Oubli and alerte). */
export function holdGlitch(scene: GlitchScene, intensity: number) {
  if (timer !== null) cancelAnimationFrame(timer)
  timer = null
  apply(scene, useSettings.getState().reducedEffects ? Math.min(intensity, 0.35) : intensity)
}

export function releaseGlitch() {
  if (timer !== null) cancelAnimationFrame(timer)
  timer = null
  apply(null, 0)
  setHeartLevel(1)
}

/** Public effect for teams: a small doubt, or the Veilleur alert. */
export function glitch(scene: 'trace' | 'alerte') {
  if (scene === 'trace') return playGlitch('trace', 700, 0.6)
  return playGlitch('alerte', 3200, 0.8)
}

const SCRAMBLE = '·.:‧∙'
/** Drops letters from a text according to intensity. Visual only: always pair with the real text for screen readers. */
export function forgetText(text: string, intensity: number, seed = 1) {
  if (intensity <= 0) return text
  let s = seed
  return [...text]
    .map((c) => {
      s = (s * 9301 + 49297) % 233280
      const r = s / 233280
      if (c === ' ') return c
      if (r < intensity * 0.55) return r < intensity * 0.12 ? SCRAMBLE[Math.floor(r * 50) % SCRAMBLE.length] : ' '
      return c
    })
    .join('')
}
