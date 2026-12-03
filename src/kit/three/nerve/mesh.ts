// Geometry of living matter: tapered tubes along branches, merged into one draw call, with the attributes the
// impulses need (edge index, distance along the edge, edge length), baked dark in the forks, small spines,
// three levels of detail.
import * as THREE from 'three'
import type { Branch } from './grow'
import type { V3 } from './graph'
import { rng } from './grow'

export type Detail = 0 | 1 | 2
const RADIAL: Record<Detail, number> = { 0: 5, 1: 8, 2: 12 }

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

export interface TubeInput {
  points: V3[]
  radii: number[]
  /** which graph edge this tube belongs to (−1: none) */
  edge: number
  /** fork darkness at the start (0..1) */
  forkDark?: number
  /** fibres: irregular thickness */
  lumpy?: number
}

/** One merged geometry from many tubes. */
export function tubesGeometry(tubes: TubeInput[], detail: Detail = 1, seed = 1) {
  const rand = rng(seed)
  const radial = RADIAL[detail]
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const col: number[] = []
  const aEdge: number[] = []
  const aS: number[] = []
  const aLen: number[] = []
  const idx: number[] = []
  for (const t of tubes) {
    const pts = t.points
    const n = pts.length
    // cumulative length
    const cum = [0]
    for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(...sub(pts[i], pts[i - 1])))
    const len = cum[n - 1]
    // parallel-transport frames
    let tan = norm(sub(pts[1], pts[0]))
    let normal = norm(cross(tan, Math.abs(tan[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
    const base = pos.length / 3
    const lumps = Array.from({ length: n }, () => 1 + (rand() - 0.5) * (t.lumpy ?? 0.25))
    for (let i = 0; i < n; i++) {
      const next = norm(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]))
      // rotate the normal to the new tangent
      const ax = cross(tan, next)
      const s = Math.hypot(...ax)
      if (s > 1e-6) {
        const c = tan[0] * next[0] + tan[1] * next[1] + tan[2] * next[2]
        const k = norm(ax)
        const ang = Math.atan2(s, c)
        const cs = Math.cos(ang)
        const sn = Math.sin(ang)
        const d = k[0] * normal[0] + k[1] * normal[1] + k[2] * normal[2]
        const x = cross(k, normal)
        normal = norm([normal[0] * cs + x[0] * sn + k[0] * d * (1 - cs), normal[1] * cs + x[1] * sn + k[1] * d * (1 - cs), normal[2] * cs + x[2] * sn + k[2] * d * (1 - cs)])
      }
      tan = next
      const bin = cross(tan, normal)
      const r = t.radii[i] * lumps[i]
      const fork = (t.forkDark ?? 0.5) * Math.exp(-cum[i] / Math.max(0.05, t.radii[0] * 3))
      for (let j = 0; j <= radial; j++) {
        const a = (j / radial) * Math.PI * 2
        const cx = Math.cos(a)
        const cy = Math.sin(a)
        const nx = normal[0] * cx + bin[0] * cy
        const ny = normal[1] * cx + bin[1] * cy
        const nz = normal[2] * cx + bin[2] * cy
        pos.push(pts[i][0] + nx * r, pts[i][1] + ny * r, pts[i][2] + nz * r)
        nor.push(nx, ny, nz)
        uv.push(j / radial, cum[i])
        const v = 1 - fork * 0.75
        col.push(v, v, v)
        aEdge.push(t.edge)
        aS.push(cum[i])
        aLen.push(len)
      }
    }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < radial; j++) {
        const a = base + i * (radial + 1) + j
        const b = a + radial + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('aEdge', new THREE.Float32BufferAttribute(aEdge, 1))
  g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1))
  g.setAttribute('aLen', new THREE.Float32BufferAttribute(aLen, 1))
  g.setIndex(idx)
  g.computeBoundingSphere()
  return g
}

/** Branches of a grown dendrite as tubes (edge index = branch index, as in grow()). Spines on thin branches. */
export function dendriteTubes(branches: Branch[], { spines = true, seed = 3 } = {}): TubeInput[] {
  const rand = rng(seed)
  const out: TubeInput[] = branches.map((b, i) => ({ points: b.points, radii: b.radii, edge: i, forkDark: b.parent >= 0 ? 0.6 : 0.2 }))
  if (!spines) return out
  for (const [i, b] of branches.entries()) {
    if (b.radii[0] > 0.06) continue
    const count = Math.round(b.length * 6)
    for (let k = 0; k < count; k++) {
      const at = Math.min(b.points.length - 2, Math.floor(rand() * (b.points.length - 1)))
      const p = b.points[at]
      const r = b.radii[at]
      const d = norm([rand() - 0.5, rand() - 0.5, rand() - 0.5])
      const l = r * (1.5 + rand() * 2)
      out.push({ points: [p, [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]], radii: [r * 0.35, r * 0.12], edge: i, forkDark: 0, lumpy: 0 })
    }
  }
  return out
}
