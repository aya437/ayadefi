// Centripetal Catmull-Rom through points, re-sampled by arc length so speed is even along the path.
import type { Vec3 } from './types'

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dist = (a: Vec3, b: Vec3) => Math.hypot(...sub(a, b))

function segment(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: number): Vec3 {
  // Barry-Goldman form, alpha 0.5
  const k = (a: Vec3, b: Vec3) => Math.max(1e-4, Math.sqrt(dist(a, b)))
  const t0 = 0
  const t1 = t0 + k(p0, p1)
  const t2 = t1 + k(p1, p2)
  const t3 = t2 + k(p2, p3)
  const u = t1 + (t2 - t1) * t
  const lerp = (a: Vec3, b: Vec3, ta: number, tb: number): Vec3 => {
    const w = (u - ta) / (tb - ta)
    return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]
  }
  const a1 = lerp(p0, p1, t0, t1)
  const a2 = lerp(p1, p2, t1, t2)
  const a3 = lerp(p2, p3, t2, t3)
  const b1 = lerp(a1, a2, t0, t2)
  const b2 = lerp(a2, a3, t1, t3)
  return lerp(b1, b2, t1, t2)
}

export interface Spline {
  length: number
  /** point at a distance d (0..length) along the path */
  at(d: number): Vec3
}

/** A path through the points. Two points give a straight line. */
export function spline(points: Vec3[], samplesPerSegment = 48): Spline {
  const pts = points.filter((p, i) => i === 0 || dist(p, points[i - 1]) > 1e-5)
  if (pts.length === 1) return { length: 0, at: () => pts[0] }
  const first: Vec3 = sub(pts[0], sub(pts[1], pts[0]))
  const n = pts.length
  const last: Vec3 = sub(pts[n - 1], sub(pts[n - 2], pts[n - 1]))
  const ext = [first, ...pts, last]
  const samples: Vec3[] = []
  for (let i = 1; i < ext.length - 2; i++)
    for (let s = 0; s < samplesPerSegment; s++) samples.push(segment(ext[i - 1], ext[i], ext[i + 1], ext[i + 2], s / samplesPerSegment))
  samples.push(pts[n - 1])
  const cum = [0]
  for (let i = 1; i < samples.length; i++) cum.push(cum[i - 1] + dist(samples[i], samples[i - 1]))
  const length = cum[cum.length - 1]
  return {
    length,
    at(d) {
      const x = Math.max(0, Math.min(length, d))
      let lo = 0
      let hi = cum.length - 1
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        if (cum[mid] < x) lo = mid
        else hi = mid
      }
      const span = cum[hi] - cum[lo] || 1
      const w = (x - cum[lo]) / span
      const a = samples[lo]
      const b = samples[hi]
      return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w]
    },
  }
}
