import { describe, expect, it } from 'vitest'
import {
  answerRecall,
  canEnter,
  completeTrial,
  displayedValues,
  doorState,
  initialProgress,
  memoryLevel,
  moonPhase,
  parseProgress,
  placeLamp,
  shouldStartGrandOubli,
  startGrandOubli,
  visitRoom,
  writeLetter,
  type Progress,
} from './progress'

const fresh = () => initialProgress(new Date('2026-12-03T22:00:00Z'))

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

  it('passe-N opens with salle-N, futur-N is ajar until passe-N is visited', () => {
    let p = completeTrial(fresh(), 'salle-1')
    expect(doorState(p, 'passe-1')).toBe('open')
    expect(doorState(p, 'futur-1')).toBe('ajar')
    expect(canEnter(p, 'futur-1')).toBe(false)
    expect(doorState(p, 'passe-2')).toBe('locked')
    p = visitRoom(p, 'passe-1')
    expect(doorState(p, 'futur-1')).toBe('open')
    expect(visitRoom(p, 'passe-1')).toBe(p)
  })

  it('salle-3 needs salle-1 and salle-2, and gives the lamp', () => {
    let p = completeTrial(fresh(), 'salle-1')
    expect(doorState(p, 'salle-3')).toBe('locked')
    p = completeTrial(p, 'salle-2')
    expect(doorState(p, 'salle-3')).toBe('open')
    expect(p.lampFound).toBe(false)
    p = completeTrial(p, 'salle-3')
    expect(p.lampFound).toBe(true)
  })

  it('jury mode opens every door without touching progress and without the Grand Oubli', () => {
    const p = fresh()
    expect(doorState(p, 'futur-3', { jury: true })).toBe('open')
    expect(shouldStartGrandOubli(p, 'futur-3', { jury: true })).toBe(false)
    expect(p.values['salle-3']).toBe(0)
  })

  it('the Laissez-passer opens every door and keeps the story', () => {
    const p: Progress = { ...fresh(), pass: true }
    for (const id of ['salle-3', 'passe-2', 'futur-2', 'futur-3'] as const) expect(doorState(p, id)).toBe('open')
    expect(shouldStartGrandOubli(p, 'futur-3')).toBe(true)
    const f = startGrandOubli(p)
    expect(f.lampFound).toBe(true)
  })
})

describe('Grand Oubli and finale', () => {
  const ready = () => visitRoom(completeTrial(completeTrial(completeTrial(fresh(), 'salle-1'), 'salle-2'), 'salle-3'), 'passe-3')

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
    expect(f.visited).toEqual(['passe-3'])
    expect(doorState(f, 'futur-3')).toBe('open')
    expect(doorState(f, 'salle-1')).toBe('shell')
    expect(memoryLevel(f, 'passe-1')).toBeLessThan(0.1)
  })

  it('grey rooms are not counted as visits', () => {
    const f = startGrandOubli(ready())
    expect(visitRoom(f, 'passe-1')).toBe(f)
  })

  it('restores after the three recalls, in any order; the lamp can be placed once', () => {
    let f = startGrandOubli(ready())
    expect(answerRecall(ready(), 1)).toEqual(ready())
    f = placeLamp(f)
    expect(f.lampPlaced).toBe(true)
    expect(placeLamp(f)).toBe(f)
    f = answerRecall(answerRecall(f, 3), 1)
    expect(f.finale).toBe('forgotten')
    expect(memoryLevel(f, 'passe-1')).toBe(1)
    expect(answerRecall(f, 1)).toBe(f)
    f = answerRecall(f, 2)
    expect(f.finale).toBe('restored')
    expect(moonPhase(f)).toBe(1)
    expect(doorState(f, 'passe-2')).toBe('open')
  })

  it('the letter is written only after dawn, trimmed to 280 characters', () => {
    const now = new Date('2026-12-04T05:00:00Z')
    expect(writeLetter(ready(), { text: 'Bonjour', card: null, name: '' }, now)).toEqual(ready())
    let f = startGrandOubli(ready())
    for (const b of [1, 2, 3] as const) f = answerRecall(f, b)
    expect(writeLetter(f, { text: '   ', card: null, name: '' })).toBe(f)
    const w = writeLetter(f, { text: 'x'.repeat(400), card: 'paris', name: '  Rayen ' }, now)
    expect(w.letter).toEqual({ text: 'x'.repeat(280), card: 'paris', name: 'Rayen', date: now.toISOString() })
  })

  it('the moon is full only at dawn', () => {
    expect(moonPhase(ready())).toBeLessThan(1)
  })
})

describe('saved progress', () => {
  it('round-trips', () => {
    const p = visitRoom(completeTrial(fresh(), 'salle-2'), 'passe-2')
    expect(parseProgress(JSON.stringify(p))).toEqual(p)
  })

  it('rejects damaged data', () => {
    expect(parseProgress(null)).toBeNull()
    expect(parseProgress('{oops')).toBeNull()
    expect(parseProgress(JSON.stringify({ version: 2 }))).toBeNull()
    const bad = { ...fresh(), values: { 'salle-1': 2, 'salle-2': 0, 'salle-3': 0 } }
    expect(parseProgress(JSON.stringify(bad))).toBeNull()
    expect(parseProgress(JSON.stringify({ ...fresh(), visited: ['salle-1'] }))).toBeNull()
    expect(parseProgress(JSON.stringify({ ...fresh(), fading: 'vite' }))).toBeNull()
    expect(parseProgress(JSON.stringify({ ...fresh(), letter: { text: 'x'.repeat(281), card: null, name: '', date: '' } }))).toBeNull()
  })

  it('an old v1 save restarts cleanly', () => {
    const v1 = { version: 1, values: { 'salle-1': 1, 'salle-2': 0, 'salle-3': 0 }, collected: { 1: true, 2: false, 3: false } }
    expect(parseProgress(JSON.stringify(v1))).toBeNull()
  })
})
