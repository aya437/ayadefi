import { describe, expect, it } from 'vitest'
import { lines } from '../core/voices'
import { actionCards, expo, memoryRooms, rooms } from './rooms'

const words = (s: string) => s.trim().split(/\s+/).length

describe('rooms content (DIRECTION §6)', () => {
  const cartels = memoryRooms().flatMap((r) => [...r.archives, ...r.futur])

  it('every cartel follows the label rules', () => {
    for (const c of cartels) {
      expect(words(c.title), c.id).toBeLessThanOrEqual(6)
      expect(words(c.text), c.id).toBeLessThanOrEqual(60)
      expect(c.text + c.title, c.id).not.toMatch(/[—!]/)
    }
  })

  it('real facts carry a source, fiction is dated after 2026', () => {
    for (const r of memoryRooms()) {
      for (const c of r.futur) expect(c.mark, c.id).toBe('Souvenir de 2046')
      for (const c of r.archives) expect(c.mark, c.id).toBe('Archives')
    }
    for (const c of cartels.filter((x) => x.mark === 'Souvenir de 2046')) expect(Number(c.year.slice(0, 4)), c.id).toBeGreaterThan(2026)
    expect(cartels.filter((c) => c.mark === 'Archives' && !c.source).map((c) => c.id)).toEqual(['chauffeur', 'carte', 'cle', 'grand-mere'])
    for (const p of expo) if (p.mark === 'Archives' && p.year !== '2026') expect(p.source, p.id).toBeTruthy()
  })

  it('ids are unique and the recalls are answerable', () => {
    const ids = cartels.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const r of memoryRooms()) {
      if (!r.recall) continue
      expect(r.recall.answer).toBeGreaterThanOrEqual(0)
      expect(r.recall.ideas.length).toBeGreaterThan(0)
    }
    expect(actionCards().length).toBeGreaterThanOrEqual(5)
  })

  it('every voice line used by a room exists', () => {
    for (const r of Object.values(rooms)) {
      for (const id of [...r.lines, r.refusLine, r.endLine].filter(Boolean)) expect(lines[id as string], `${r.id}: ${id}`).toBeTruthy()
    }
  })
})
