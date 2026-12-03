// How a person walks a path: speed curve, gaze leading the body, the body's small motions.
import type { Ease } from './types'

export const GAZE_LEAD = 0.25
export const GAZE_EARLY = 0.2

const PROFILES: Record<Ease, { accel: number; decel: number; cruise: number }> = {
  walk: { accel: 0.6, decel: 1.1, cruise: 1.45 },
  drift: { accel: 1.2, decel: 1.6, cruise: 0.9 },
  reveal: { accel: 1.6, decel: 1.8, cruise: 1.1 },
  heavy: { accel: 1.0, decel: 1.4, cruise: 1.0 },
}

/** Smooth start and stop: speed rises and falls with a smoothstep, so acceleration never jumps. */
export interface Profile {
  duration: number
  /** distance covered at time t */
  at(t: number): number
  speed(t: number): number
}

export function profile(length: number, ease: Ease = 'walk', seconds?: number): Profile {
  if (length <= 1e-6) return { duration: 0, at: () => length, speed: () => 0 }
  const p = PROFILES[ease]
  // long legs walk faster, up to 2.4 m/s
  let cruise = ease === 'walk' ? Math.min(2.4, Math.max(p.cruise, 1.3 + (length - 8) * 0.06)) : p.cruise
  let a = p.accel
  let b = p.decel
  // smoothstep ramps cover half their time at cruise speed
  const ramp = (a + b) / 2
  let plateau = length / cruise - ramp
  if (plateau < 0) {
    // short leg: shrink ramps, keep the shape
    const k = Math.sqrt(length / (cruise * ramp))
    a *= k
    b *= k
    cruise *= k
    plateau = 0
  }
  let duration = a + plateau + b
  let scale = 1
  if (seconds && seconds > 0) {
    scale = duration / seconds
    duration = seconds
  }
  const ss = (x: number) => x * x * (3 - 2 * x)
  // integral of smoothstep from 0 to x: x^3 - x^4/2
  const iss = (x: number) => x * x * x - (x * x * x * x) / 2
  const raw = (t: number) => {
    if (t <= 0) return 0
    if (t < a) return cruise * a * iss(t / a)
    const da = cruise * a * 0.5
    if (t < a + plateau) return da + cruise * (t - a)
    const dp = da + cruise * plateau
    const u = Math.min(1, (t - a - plateau) / b)
    // decel: integral of (1 - smoothstep)
    return dp + cruise * b * (u - iss(u))
  }
  const rawSpeed = (t: number) => {
    if (t <= 0) return 0
    if (t < a) return cruise * ss(t / a)
    if (t < a + plateau) return cruise
    return cruise * (1 - ss(Math.min(1, (t - a - plateau) / b)))
  }
  const total = raw(a + plateau + b)
  return {
    duration,
    at: (t) => (Math.min(1, raw(t * scale) / total) * length),
    speed: (t) => (rawSpeed(t * scale) / total) * length * scale,
  }
}

/**
 * Walk clock tau starts when the visitor decides to move. The feet start GAZE_LEAD later and take p.duration;
 * the gaze uses the same speed shape but starts at once and arrives GAZE_EARLY before the feet.
 */
export function walkDuration(p: Profile) {
  return p.duration + GAZE_LEAD
}
export function feetProgress(p: Profile, length: number, tau: number) {
  if (length <= 1e-6) return 1
  return p.at(Math.max(0, tau - GAZE_LEAD)) / length
}
export function gazeProgress(p: Profile, length: number, tau: number) {
  if (length <= 1e-6 || p.duration <= 0) return 1
  const span = p.duration + GAZE_LEAD - GAZE_EARLY
  const u = Math.max(0, Math.min(1, tau / span))
  return p.at(u * p.duration) / length
}

/** Bob of the head: offsets in metres [x, y] from distance walked and current speed. */
export function bob(distance: number, speed: number): [number, number] {
  const step = 0.72
  const phase = (distance / step) * Math.PI
  const k = Math.min(1, speed / 1.4)
  return [Math.sin(phase) * 0.006 * k, Math.abs(Math.sin(phase)) * 0.012 * k - 0.006 * k]
}

/** Idle breath: slow noise of 3 mm and 0.12 degrees, 6 s period. Returns [x, y, roll radians]. */
export function breath(time: number): [number, number, number] {
  const w = (Math.PI * 2) / 6
  return [Math.sin(time * w * 0.7) * 0.0015, Math.sin(time * w) * 0.003, Math.sin(time * w * 0.53 + 1) * 0.0021]
}
