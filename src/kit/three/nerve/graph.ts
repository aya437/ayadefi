// A nerve network as a graph (pure, no three.js): curves with real lengths, joints, rings, named ends.
// fire() plans an impulse along the real route: speed, splits at branches, 60 ms pauses on rings.

export type V3 = [number, number, number]

export interface NerveEdge {
  a: number
  b: number
  /** polyline from node a to node b, metres */
  points: V3[]
  length: number
}

export interface NerveNode {
  pos: V3
  /** a brass ring (node of Ranvier): the signal pauses 60 ms then jumps */
  ring?: boolean
  /** a named end: a lamp, a door, an exhibit */
  name?: string
}

export interface NerveGraph {
  nodes: NerveNode[]
  edges: NerveEdge[]
}

export const RING_PAUSE = 0.06

export function polyLength(pts: V3[]) {
  let l = 0
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])
  return l
}

export function makeGraph(nodes: NerveNode[], edges: { a: number; b: number; points?: V3[] }[]): NerveGraph {
  return {
    nodes,
    edges: edges.map((e) => {
      const points = e.points ?? [nodes[e.a].pos, nodes[e.b].pos]
      return { a: e.a, b: e.b, points, length: polyLength(points) }
    }),
  }
}

export const nodeByName = (g: NerveGraph, name: string) => g.nodes.findIndex((n) => n.name === name)

/** One edge travelled by an impulse: when the head enters it, from which side, how fast. */
export interface Leg {
  edge: number
  /** seconds after fire() when the head enters the edge */
  start: number
  /** 1 = from a to b, -1 = from b to a */
  dir: 1 | -1
  speed: number
}

export interface Plan {
  legs: Leg[]
  /** seconds after fire() when the head reaches each node it visits */
  arrivals: Map<number, number>
  duration: number
}

/**
 * Plan an impulse from a node. With `to`, it follows the shortest route only (and the arrival is the target).
 * Without, it spreads into every branch, as far as `reach` metres (a wave).
 */
export function plan(g: NerveGraph, from: number, opts: { to?: number; speed?: number; reach?: number } = {}): Plan {
  const speed = opts.speed ?? 7
  const reach = opts.reach ?? Infinity
  const adj: { edge: number; other: number; dir: 1 | -1 }[][] = g.nodes.map(() => [])
  g.edges.forEach((e, i) => {
    adj[e.a].push({ edge: i, other: e.b, dir: 1 })
    adj[e.b].push({ edge: i, other: e.a, dir: -1 })
  })
  // Dijkstra on time (length / speed + ring pauses)
  const time = g.nodes.map(() => Infinity)
  const dist = g.nodes.map(() => Infinity)
  const via: ({ edge: number; from: number; dir: 1 | -1 } | null)[] = g.nodes.map(() => null)
  time[from] = 0
  dist[from] = 0
  const done = new Set<number>()
  while (true) {
    let u = -1
    for (let i = 0; i < time.length; i++) if (!done.has(i) && time[i] < Infinity && (u < 0 || time[i] < time[u])) u = i
    if (u < 0) break
    done.add(u)
    if (opts.to === u) break
    const leave = time[u] + (g.nodes[u].ring && u !== from ? RING_PAUSE : 0)
    for (const { edge, other, dir } of adj[u]) {
      const d = dist[u] + g.edges[edge].length
      if (d > reach) continue
      const t = leave + g.edges[edge].length / speed
      if (t < time[other]) {
        time[other] = t
        dist[other] = d
        via[other] = { edge, from: u, dir }
      }
    }
  }
  const keep = new Set<number>()
  if (opts.to !== undefined) {
    let n = opts.to
    if (time[n] === Infinity) return { legs: [], arrivals: new Map(), duration: 0 }
    while (n !== from) {
      keep.add(n)
      n = via[n]!.from
    }
    keep.add(from)
  } else time.forEach((t, i) => t < Infinity && keep.add(i))
  const legs: Leg[] = []
  const arrivals = new Map<number, number>()
  let duration = 0
  for (const n of keep) {
    arrivals.set(n, time[n])
    duration = Math.max(duration, time[n])
    const v = via[n]
    if (!v) continue
    const leave = time[v.from] + (g.nodes[v.from].ring && v.from !== from ? RING_PAUSE : 0)
    legs.push({ edge: v.edge, start: leave, dir: v.dir, speed })
  }
  legs.sort((a, b) => a.start - b.start)
  return { legs, arrivals, duration }
}
