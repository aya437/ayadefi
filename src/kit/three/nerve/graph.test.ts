import { describe, expect, it } from 'vitest'
import { makeGraph, plan, RING_PAUSE } from './graph'

// a line 0-1-2 (ring at 1) and a branch 1-3
const g = makeGraph(
  [{ pos: [0, 0, 0], name: 'source' }, { pos: [7, 0, 0], ring: true }, { pos: [14, 0, 0], name: 'lamp' }, { pos: [7, 0, 14], name: 'door' }],
  [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 3, b: 1 }],
)

describe('nerve impulses', () => {
  it('follows the real route and pauses on rings', () => {
    const p = plan(g, 0, { to: 2, speed: 7 })
    expect(p.legs.map((l) => l.edge)).toEqual([0, 1])
    expect(p.arrivals.get(2)).toBeCloseTo(1 + RING_PAUSE + 1, 6)
    expect(p.legs[1].start).toBeCloseTo(1 + RING_PAUSE, 6)
  })

  it('splits at branches and arrives in order of distance', () => {
    const p = plan(g, 0, { speed: 7 })
    expect(p.legs).toHaveLength(3)
    expect(p.arrivals.get(2)!).toBeLessThan(p.arrivals.get(3)!)
    // the branch is travelled from 1 towards 3, i.e. against its a→b direction
    expect(p.legs.find((l) => l.edge === 2)!.dir).toBe(-1)
  })

  it('stops where the reach ends (a signal that dies)', () => {
    const p = plan(g, 0, { reach: 10 })
    expect(p.arrivals.has(2)).toBe(false)
    expect(p.arrivals.has(1)).toBe(true)
  })

  it('timing is pure: the same plan whatever the frame rate', () => {
    const a = plan(g, 3, { to: 0 })
    const b = plan(g, 3, { to: 0 })
    expect(a).toEqual(b)
    // head position sampled at 30 and 144 fps lands on the same arrival time
    for (const fps of [30, 144]) {
      let t = 0
      while (t < a.arrivals.get(0)!) t += 1 / fps
      expect(t - a.arrivals.get(0)!).toBeLessThan(1 / fps + 1e-9)
    }
  })
})

import { grow, rallChild } from './grow'

describe('growth', () => {
  it('is deterministic, thins by Rall’s law and makes a connected graph', () => {
    const o = { seed: 4, root: [0, 0, 0] as [number, number, number], dir: [0, 1, 0] as [number, number, number], length: 2, radius: 0.2, depth: 3 }
    const a = grow(o)
    const b = grow(o)
    expect(a.branches.length).toBe(b.branches.length)
    expect(a.branches[5].points).toEqual(b.branches[5].points)
    expect(a.branches.length).toBeGreaterThanOrEqual(15)
    expect(rallChild(1, 2) ** 1.5 * 2).toBeCloseTo(1, 6)
    for (const br of a.branches.slice(1)) expect(br.radii[0]).toBeLessThan(a.branches[br.parent].radii[0])
    // every tip is reachable from the root
    const p = plan(a.graph, 0)
    expect(p.arrivals.size).toBe(a.graph.nodes.length)
  })
})
