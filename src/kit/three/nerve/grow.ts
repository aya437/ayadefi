// Dendrites from seeded rules (pure): branch angle, thinning by Rall's law, curvature, spines.
// The result is both the shape (branches with radii) and the nerve graph that impulses travel.
import { makeGraph, type NerveGraph, type NerveNode, type V3 } from './graph'

export interface GrowOptions {
  seed: number
  root: V3
  /** initial direction (normalised inside) */
  dir: V3
  /** length of the first branch, metres */
  length: number
  /** radius at the root */
  radius: number
  /** levels of branching */
  depth: number
  /** angle between the two children, radians */
  angle?: number
  /** each child is this fraction of its parent's length */
  lengthDecay?: number
  /** how much a branch wanders, 0..1 */
  curl?: number
  /** pull towards a direction (up for columns, out for fans) */
  bias?: V3
  biasStrength?: number
  /** points per metre along a branch */
  density?: number
  /** spread children in a plane (fans, like Purkinje cells) */
  flat?: V3
  /** probability of a third child */
  triple?: number
}

export interface Branch {
  points: V3[]
  radii: number[]
  parent: number
  depth: number
  /** distance from the root to the start of this branch */
  from: number
  length: number
}

/** Deterministic random numbers (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const rotate = (v: V3, axis: V3, ang: number): V3 => {
  // Rodrigues
  const k = norm(axis)
  const c = Math.cos(ang)
  const s = Math.sin(ang)
  const d = v[0] * k[0] + v[1] * k[1] + v[2] * k[2]
  const x = cross(k, v)
  return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)]
}

/** Rall's 3/2 power law: a parent splitting into n equal children. */
export const rallChild = (r: number, n = 2) => r / Math.pow(n, 2 / 3)

export function grow(o: GrowOptions): { branches: Branch[]; graph: NerveGraph } {
  const rand = rng(o.seed)
  const angle = o.angle ?? 0.7
  const decay = o.lengthDecay ?? 0.72
  const curl = o.curl ?? 0.35
  const density = o.density ?? 5
  const branches: Branch[] = []
  const nodes: NerveNode[] = [{ pos: o.root }]
  const edges: { a: number; b: number; points: V3[] }[] = []

  const walk = (start: V3, dir0: V3, length: number, r0: number, depth: number, parent: number, from: number, startNode: number) => {
    const n = Math.max(3, Math.round(length * density))
    const pts: V3[] = [start]
    const radii: number[] = [r0]
    let dir = norm(dir0)
    let p = start
    const r1 = r0 * 0.82
    for (let i = 1; i <= n; i++) {
      // wander, then lean towards the bias
      const wob: V3 = [(rand() - 0.5) * curl, (rand() - 0.5) * curl, (rand() - 0.5) * curl]
      dir = norm(add(dir, wob, 0.35))
      if (o.bias) dir = norm(add(dir, norm(o.bias), (o.biasStrength ?? 0.15) / density))
      p = add(p, dir, length / n)
      pts.push(p)
      radii.push(r0 + (r1 - r0) * (i / n))
    }
    const index = branches.length
    branches.push({ points: pts, radii, parent, depth, from, length })
    const endNode = nodes.length
    nodes.push({ pos: p })
    edges.push({ a: startNode, b: endNode, points: pts })
    if (depth <= 0) return
    const kids = rand() < (o.triple ?? 0) ? 3 : 2
    const rc = rallChild(r1, kids)
    // children open around an axis perpendicular to the branch (in the fan plane if given)
    let axis = o.flat ? norm(cross(dir, o.flat)) : norm(cross(dir, [rand() - 0.5, rand() - 0.5, rand() - 0.5]))
    if (!Number.isFinite(axis[0])) axis = [1, 0, 0]
    for (let k = 0; k < kids; k++) {
      const spread = kids === 2 ? (k ? 1 : -1) * angle * 0.5 : (k - 1) * angle * 0.55
      const jitter = (rand() - 0.5) * angle * 0.3
      let d = rotate(dir, axis, spread + jitter)
      if (!o.flat) d = rotate(d, dir, (rand() - 0.5) * 1.2)
      // children start a little inside the parent's end, so the joint is welded
      const s = add(p, dir, -r1 * 0.5)
      walk(s, d, length * decay * (0.85 + rand() * 0.3), rc, depth - 1, index, from + length, endNode)
    }
  }
  walk(o.root, o.dir, o.length, o.radius, o.depth, -1, 0, 0)
  return { branches, graph: makeGraph(nodes, edges) }
}

/** Several growths as one shape and one graph (node and edge indices are shifted). */
export function mergeGrowths(list: { branches: Branch[]; graph: NerveGraph }[]) {
  const branches: Branch[] = []
  const nodes: NerveNode[] = []
  const edges: { a: number; b: number; points: V3[] }[] = []
  for (const g of list) {
    const bo = branches.length
    const no = nodes.length
    for (const b of g.branches) branches.push({ ...b, parent: b.parent >= 0 ? b.parent + bo : -1 })
    nodes.push(...g.graph.nodes)
    for (const e of g.graph.edges) edges.push({ a: e.a + no, b: e.b + no, points: e.points })
  }
  const roots: number[] = []
  let offset = 0
  for (const g of list) {
    roots.push(offset)
    offset += g.graph.nodes.length
  }
  return { branches, graph: makeGraph(nodes, edges), roots }
}
