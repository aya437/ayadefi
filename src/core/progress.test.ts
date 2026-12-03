import { describe, expect, it } from 'vitest'
import {
  answerRecall,
  completeTrial,
  displayedValues,
  doorState,
  initialProgress,
  moonPhase,
  parseProgress,
  placeObject,
  shouldStartGrandOubli,
  startGrandOubli,
  type Progress,
} from './progress'

const fresh = () => initialProgress(new Date('2026-12-03T22:00:00Z'))
const collect = (p: Progress, b: 1 | 2 | 3): Progress => ({ ...p, collected: { ...p.collected, [b]: true } })

describe('unlock rules', () => {
  it('starts with every value at 0 and only salle-1 and salle-2 open', () => {
    const p = fresh()
    expect(p.values).toEqual({ 'salle-1': 0, 'salle-2': 0, 'salle-3': 0 })
    expect(doorState(p, 'salle-1')).toBe('open')
    expect(doorState(p, 'salle-2')).toBe('open')
    expect(doorState(p, 'salle-3')).toBe('locked')
    for (const id of ['passe-1', 'passe-2', 'passe-3', 'futur-1', 'futur-2', 'futur-3'] as const)
      expect(doorState(p, id)).toBe('locked')
  })

  it('completing is idempotent and never goes back to 0', () => {
    const a = completeTrial(fresh(), 'salle-1')
    const b = completeTrial(a, 'salle-1')
    expect(a.values['salle-1']).toBe(1)
    expect(b).toBe(a)
  })

  it('passe-N opens with salle-N, futur-N is ajar until passe-N is collected', () => {
    let p = completeTrial(fresh(), 'salle-1')
    expect(doorState(p, 'passe-1')).toBe('open')
    expect(doorState(p, 'futur-1')).toBe('ajar')
    expect(doorState(p, 'passe-2')).toBe('locked')
    p = collect(p, 1)
    expect(doorState(p, 'futur-1')).toBe('open')
  })

  it('salle-3 needs salle-1 and salle-2', () => {
    let p = completeTrial(fresh(), 'salle-1')
    expect(doorState(p, 'salle-3')).toBe('locked')
    p = completeTrial(p, 'salle-2')
    expect(doorState(p, 'salle-3')).toBe('open')
  })

  it('jury mode opens every door without touching progress', () => {
    const p = fresh()
    expect(doorState(p, 'futur-3', { jury: true })).toBe('open')
    expect(shouldStartGrandOubli(p, 'futur-3', { jury: true })).toBe(false)
    expect(p.values['salle-3']).toBe(0)
  })
})

describe('Grand Oubli and finale', () => {
  const ready = () => collect(completeTrial(completeTrial(completeTrial(fresh(), 'salle-1'), 'salle-2'), 'salle-3'), 3)

  it('starts the first time futur-3 opens, only once', () => {
    const p = ready()
    expect(shouldStartGrandOubli(p, 'futur-3')).toBe(true)
    const f = startGrandOubli(p)
    expect(f.finale).toBe('forgotten')
    expect(shouldStartGrandOubli(f, 'futur-3')).toBe(false)
    expect(startGrandOubli(f)).toBe(f)
  })

  it('shows every value as 0 but keeps the real ones', () => {
    const f = startGrandOubli(ready())
    expect(displayedValues(f)).toEqual({ 'salle-1': 0, 'salle-2': 0, 'salle-3': 0 })
    expect(f.values).toEqual({ 'salle-1': 1, 'salle-2': 1, 'salle-3': 1 })
    expect(doorState(f, 'futur-3')).toBe('open')
    expect(doorState(f, 'salle-1')).toBe('shell')
  })

  it('restores after the object is placed and the three recalls are given', () => {
    let f = startGrandOubli(ready())
    expect(answerRecall(f, 1)).toBe(f)
    f = placeObject(f)
    expect(f.objectPlaced).toBe(true)
    f = answerRecall(answerRecall(f, 1), 2)
    expect(f.finale).toBe('forgotten')
    f = answerRecall(f, 3)
    expect(f.finale).toBe('restored')
    expect(moonPhase(f)).toBe(1)
    expect(doorState(f, 'passe-2')).toBe('open')
  })

  it('the moon is full only at the finale', () => {
    expect(moonPhase(ready())).toBeLessThan(1)
  })
})

describe('saved progress', () => {
  it('round-trips', () => {
    const p = completeTrial(fresh(), 'salle-2')
    expect(parseProgress(JSON.stringify(p))).toEqual(p)
  })

  it('rejects damaged data', () => {
    expect(parseProgress(null)).toBeNull()
    expect(parseProgress('{oops')).toBeNull()
    expect(parseProgress(JSON.stringify({ version: 2 }))).toBeNull()
    const bad = { ...fresh(), values: { 'salle-1': 2, 'salle-2': 0, 'salle-3': 0 } }
    expect(parseProgress(JSON.stringify(bad))).toBeNull()
    expect(parseProgress(JSON.stringify({ ...fresh(), wish: 'x'.repeat(141) }))).toBeNull()
  })
})
