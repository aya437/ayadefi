import { describe, expect, it } from 'vitest'
import { forgettingIndex, simulate, withAnomaly } from './veilleur'

describe('Veilleur forgetting index', () => {
  const clean = simulate()

  it('is deterministic and between 0 and 100', () => {
    expect(simulate()).toEqual(simulate())
    const r = forgettingIndex(clean, 'naive')
    expect(r.value).toBeGreaterThanOrEqual(0)
    expect(r.value).toBeLessThanOrEqual(100)
    expect(forgettingIndex(clean, 'corrected').value).toBe(r.value)
  })

  it('missing reading: counted as 0 lux it lowers the index; the correction leaves it out', () => {
    const d = withAnomaly(clean, 'manquante')
    const naive = forgettingIndex(d, 'naive')
    const fixed = forgettingIndex(d, 'corrected')
    expect(naive.value).toBeLessThan(fixed.value)
    expect(fixed.notes.join()).toMatch(/manquant/)
    expect(Math.abs(fixed.value - forgettingIndex(clean, 'corrected').value)).toBeLessThan(1)
  })

  it('inconsistent reading: an impossible humidity is replaced by its neighbours', () => {
    const d = withAnomaly(clean, 'incoherente')
    const naive = forgettingIndex(d, 'naive')
    const fixed = forgettingIndex(d, 'corrected')
    expect(naive.value).not.toBe(fixed.value)
    expect(fixed.notes.join()).toMatch(/contredit/)
  })

  it('duplicate visit: counted once after correction, which raises the index', () => {
    const d = withAnomaly(clean, 'doublon')
    const naive = forgettingIndex(d, 'naive')
    const fixed = forgettingIndex(d, 'corrected')
    expect(fixed.value).toBeGreaterThan(naive.value)
    expect(fixed.value).toBe(forgettingIndex(clean, 'corrected').value)
  })

  it('every step adds up to the result', () => {
    const r = forgettingIndex(withAnomaly(clean, 'doublon'), 'naive')
    const sum = Math.round(r.steps.reduce((a, s) => a + s.value, 0) * 10) / 10
    expect(Math.abs(sum - r.value)).toBeLessThan(0.2)
  })
})
