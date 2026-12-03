import { describe, expect, it } from 'vitest'
import { spline } from './spline'
import { springStep } from './spring'
import { feetProgress, gazeProgress, profile, walkDuration } from './walk'

describe('camera math', () => {
  it('spline speed is even along the path', () => {
    const s = spline([[0, 0, 0], [1, 0, -0.2], [5, 0, -6], [6, 0, -12]])
    const n = 40
    const steps: number[] = []
    let prev = s.at(0)
    for (let i = 1; i <= n; i++) {
      const p = s.at((s.length * i) / n)
      steps.push(Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]))
      prev = p
    }
    const mean = steps.reduce((a, b) => a + b) / n
    for (const d of steps) expect(Math.abs(d - mean) / mean).toBeLessThan(0.03)
    expect(s.at(s.length)).toEqual([6, 0, -12])
  })

  it('walking never goes backwards nor past the end, and stops softly', () => {
    for (const len of [0.4, 3, 12, 40]) {
      const p = profile(len)
      let last = -1
      for (let t = 0; t <= p.duration; t += 0.01) {
        const d = p.at(t)
        expect(d).toBeGreaterThanOrEqual(last - 1e-9)
        expect(d).toBeLessThanOrEqual(len + 1e-9)
        last = d
      }
      expect(p.at(p.duration)).toBeCloseTo(len, 6)
      expect(p.speed(p.duration)).toBeCloseTo(0, 3)
      expect(p.speed(0)).toBe(0)
      expect(Math.max(...Array.from({ length: 200 }, (_, i) => p.speed((p.duration * i) / 200)))).toBeLessThanOrEqual(2.41)
    }
  })

  it('cruises at a human pace', () => {
    const p = profile(12)
    expect(p.speed(p.duration / 2)).toBeGreaterThan(1.3)
    expect(p.speed(p.duration / 2)).toBeLessThan(1.7)
  })

  it('the gaze leads the feet and arrives first', () => {
    const len = 10
    const p = profile(len)
    expect(gazeProgress(p, len, 0.2)).toBeGreaterThan(0)
    expect(feetProgress(p, len, 0.2)).toBe(0)
    for (let t = 0; t < walkDuration(p); t += 0.05) expect(gazeProgress(p, len, t)).toBeGreaterThanOrEqual(feetProgress(p, len, t) - 1e-9)
    expect(gazeProgress(p, len, walkDuration(p) - 0.2)).toBeCloseTo(1, 6)
  })

  it('springs do not overshoot and give the same result at 30 and 144 fps', () => {
    const run = (fps: number) => {
      let x = 0
      let v = 0
      let max = 0
      for (let t = 0; t < 1; t += 1 / fps) {
        ;[x, v] = springStep(x, v, 1, 0.18, 1 / fps)
        max = Math.max(max, x)
      }
      return { x, max }
    }
    const a = run(30)
    const b = run(144)
    expect(a.max).toBeLessThanOrEqual(1)
    expect(b.max).toBeLessThanOrEqual(1)
    expect(Math.abs(a.x - b.x)).toBeLessThan(0.002)
  })
})
