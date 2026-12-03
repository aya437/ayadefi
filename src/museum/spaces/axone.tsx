// The axone (docs/CINEMA.md B): the passage between spaces, built like a real axon. A curved tunnel 14 m long,
// turning 70°, 2.4 m wide, 3 m high: myelin sleeves of pale plaster and bare brass rings every 3 m.
// Local frame: the tunnel ENDS at the origin, heading −Z, so it can be attached to the entrance of any space.
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { surface } from '../../kit/three/surface'
import { makeGraph, NerveLights, Nerves, NerveNetwork, tubesGeometry, type NerveNode } from '../../kit/three/nerve'
import { live } from '../camera/store'
import type { Station, Vec3, Vec3 as V3 } from '../camera/types'

export const AXONE = { length: 14, turn: (70 * Math.PI) / 180, width: 2.4, height: 3, rib: 0.8, dark: [5, 8] as [number, number] }
const R = AXONE.length / AXONE.turn

/** Point on the centre line at distance s from the START (0..14), at height y, with the forward direction. */
export function axonePoint(s: number, y = 0): { p: Vec3; dir: Vec3 } {
  // straight beyond both ends
  if (s > AXONE.length) return { p: [0, y, -(s - AXONE.length)], dir: [0, 0, -1] }
  if (s < 0) {
    const a = axonePoint(0, y)
    return { p: [a.p[0] + a.dir[0] * s, y, a.p[2] + a.dir[2] * s], dir: a.dir }
  }
  const th = ((AXONE.length - s) / AXONE.length) * AXONE.turn
  // the tunnel bends to the left as you walk
  const p: Vec3 = [-R + R * Math.cos(th), y, R * Math.sin(th)]
  const dir: Vec3 = [-Math.sin(th), 0, -Math.cos(th)]
  return { p, dir }
}

/** Distance along the tunnel of a world point (inverse of axonePoint, for the thread). */
export function axoneS(x: number, z: number) {
  const th = Math.atan2(z, x + R)
  return AXONE.length - (th / AXONE.turn) * AXONE.length
}

/** Half cross-section: from the centre of the floor, up the wall, over the vault to the top. Returns [x, y]. */
function profile(): [number, number][] {
  const w = AXONE.width / 2
  const wall = 1.9
  const pts: [number, number][] = [[0, 0], [w, 0], [w, wall]]
  const rise = AXONE.height - wall
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2)
    pts.push([w * Math.cos(a), wall + rise * Math.sin(a)])
  }
  return pts
}

/** Sweep the full arch profile (both halves) along the curve. UVs in metres: u around, v along. */
function sweep(prof: [number, number][], from = 0, to = AXONE.length, steps = 70, inset = 0, bulge = false) {
  const full = [...prof.slice().reverse().map(([x, y]) => [-x, y] as [number, number]), ...prof.slice(1)]
  const cum = [0]
  for (let i = 1; i < full.length; i++) cum.push(cum[i - 1] + Math.hypot(full[i][0] - full[i - 1][0], full[i][1] - full[i - 1][1]))
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (let k = 0; k <= steps; k++) {
    const s = from + ((to - from) * k) / steps
    const { p, dir } = axonePoint(s)
    const side: Vec3 = [-dir[2], 0, dir[0]] // right-hand side of the walk
    // a myelin sleeve swells a little between its rings
    const swell = bulge ? 1 + 0.07 * Math.sin((Math.PI * (s - from)) / Math.max(0.01, to - from)) : 1
    full.forEach(([x, y], i) => {
      const xx = x * (1 - inset / Math.max(0.01, Math.abs(x) + 1e-3)) * (y > 0.05 ? swell : 1)
      pos.push(p[0] + side[0] * xx, y > 0.05 ? y * (0.98 + 0.02 * swell) : y, p[2] + side[2] * xx)
      uv.push(cum[i], s)
    })
  }
  const n = full.length
  for (let k = 0; k < steps; k++)
    for (let i = 0; i < n - 1; i++) {
      const a = k * n + i
      const b = a + n
      idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  // baked AO: darker in the corners of floor and wall, and at the crown
  const col = new Float32Array((pos.length / 3) * 3)
  for (let i = 0; i < pos.length / 3; i++) {
    const y = pos[i * 3 + 1]
    const u = uv[i * 2] / cum[cum.length - 1]
    const corner = Math.exp(-Math.pow((y - 0) / 0.35, 2)) * Math.min(1, Math.abs(u - 0.5) * 3)
    const v = 1 - 0.45 * corner
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  return g
}

export const thread = { wait: 0, stop: AXONE.length }
/** rings (nodes of Ranvier) every 3 m: the brass bands between the myelin sleeves */
export const RINGS = [0, 3, 6, 9, 12, AXONE.length]

/** The passage's nerve: a chain of rings along the crown, and a floor chain that every footstep wakes. */
function axoneGraph() {
  const nodes: NerveNode[] = []
  const edges: { a: number; b: number; points: V3[] }[] = []
  const crown = AXONE.height - 0.06
  RINGS.forEach((s, i) => {
    nodes.push({ pos: axonePoint(s, crown).p, ring: true, name: `ring-${i}` })
    if (i) {
      const pts: V3[] = []
      for (let k = 0; k <= 12; k++) pts.push(axonePoint(RINGS[i - 1] + ((s - RINGS[i - 1]) * k) / 12, crown).p)
      edges.push({ a: i - 1, b: i, points: pts })
    }
  })
  const floor0 = nodes.length
  const N = 28
  for (let k = 0; k <= N; k++) {
    nodes.push({ pos: axonePoint((AXONE.length * k) / N, 0.006).p, name: k === N ? 'floor-end' : undefined })
    if (k) {
      const pts: V3[] = []
      for (let q = 0; q <= 4; q++) pts.push(axonePoint((AXONE.length * (k - 1 + q / 4)) / N, 0.006).p)
      edges.push({ a: floor0 + k - 1, b: floor0 + k, points: pts })
    }
  }
  return { graph: makeGraph(nodes, edges), floor0, floorN: N }
}

/** The passage, made like a real axon: myelin sleeves of pale plaster, 3 m each, bare brass rings between them,
 * a lamp on every ring. The signal jumps from ring to ring; each footstep sends a small impulse along the floor. */
export function Axone({ exitColor = '#ffb95a', entryColor = '#ffb95a', exitLight = 1 }: { exitColor?: string; entryColor?: string; exitLight?: number }) {
  const { sleeves, rings, net, nerveGeo, floor0, floorN } = useMemo(() => {
    const sleeves: THREE.BufferGeometry[] = []
    for (let i = 1; i < RINGS.length; i++) sleeves.push(sweep(profile(), RINGS[i - 1] + 0.05, RINGS[i] - 0.05, 30, 0, true))
    // the first and last metres outside the tunnel, so its ends are never seen as an edge
    sleeves.push(sweep(profile(), -1.5, 0, 4), sweep(profile(), AXONE.length, AXONE.length + 0.6, 2))
    const ringGeos = RINGS.slice(0, -1).concat(AXONE.length - 0.02).map((s) => ringGeometry(s))
    const { graph, floor0, floorN } = axoneGraph()
    const net = new NerveNetwork(graph)
    const nerveGeo = tubesGeometry(
      graph.edges.map((e, i) => ({ points: e.points, radii: e.points.map(() => (i < RINGS.length - 1 ? 0.018 : 0.006)), edge: i, forkDark: 0, lumpy: 0 })),
      0,
    )
    return { sleeves: mergeGeometries(sleeves), rings: mergeGeometries(ringGeos), net, nerveGeo, floor0, floorN }
  }, [])
  // rings warm when the signal lands on them
  const ringGlow = useRef(RINGS.map(() => 0))
  const lampMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a1d10', emissive: '#ffb060', emissiveIntensity: 0.2, toneMapped: false }), [])
  useEffect(() => {
    net.onNode = (n) => {
      if (n < RINGS.length) ringGlow.current[n] = 1
    }
  }, [net])
  const lastStep = useRef(0)
  const nextFire = useRef(1)
  useFrame((_, dt) => {
    const s = axoneS(live.eye[0], live.eye[2])
    // footsteps: one small impulse every 0.72 m, running ahead of you and dying after 4 m
    if (s > 0 && s < AXONE.length && Math.abs(s - lastStep.current) > 0.72) {
      lastStep.current = s
      const k = Math.min(floorN - 1, Math.max(0, Math.round((s / AXONE.length) * floorN)))
      net.fire(floor0 + k, { to: floor0 + Math.min(floorN, k + 6), strength: 0.5, distance: 0 })
    }
    // the passage itself: an impulse jumps ring to ring now and then (faster while the next room loads)
    if (net.time > nextFire.current) {
      nextFire.current = net.time + (thread.wait ? 1.2 : 3 + Math.random() * 3)
      net.fire(0, { to: RINGS.length - 1, strength: 0.9, distance: 14 })
    }
    for (let i = 0; i < RINGS.length; i++) ringGlow.current[i] = Math.max(0, ringGlow.current[i] - dt * 1.6)
    lampMat.emissiveIntensity = 0.25 + 4 * Math.max(...ringGlow.current)
  })
  const sleeveMat = surface('plaster', { mapping: 'uv', tint: '#b5aa9a', ao: true })
  const brass = surface('brass')
  const exit = axonePoint(AXONE.length - 0.2, 1.9).p
  const entry = axonePoint(0.4, 1.9).p
  return (
    <group>
      <mesh geometry={sleeves} material={sleeveMat} receiveShadow />
      <mesh geometry={rings} material={brass} />
      <Nerves net={net} geometry={nerveGeo} living={{ museumLine: 0.5, bone: '#e8dcc6', plum: '#6a4a3a' }} />
      <RingLamps material={lampMat} />
      <NerveLights nets={[net]} intensity={2.4} distance={4} />
      {/* the colour of the next space reaches into the end of the passage */}
      <pointLight position={exit} color={exitColor} intensity={6 * exitLight} distance={7} decay={2} />
      <pointLight position={entry} color={entryColor} intensity={3} distance={6} decay={2} />
    </group>
  )
}

/** A small bulb on each ring, at the crown. */
function RingLamps({ material }: { material: THREE.Material }) {
  return (
    <group>
      {RINGS.slice(1, -1).map((s) => (
        <mesh key={s} position={axonePoint(s, AXONE.height - 0.16).p} material={material}>
          <sphereGeometry args={[0.045, 12, 8]} />
        </mesh>
      ))}
    </group>
  )
}

/** A bare brass band following the arch, at distance s. */
function ringGeometry(s: number) {
  const prof = profile()
  const full = [...prof.slice().reverse().map(([x, y]) => [-x, y] as [number, number]), ...prof.slice(1)]
  const { p, dir } = axonePoint(s)
  const side: V3 = [-dir[2], 0, dir[0]]
  const pts = full.map(([x, y]) => new THREE.Vector3(p[0] + side[0] * x * 0.97, Math.max(0.02, y * 0.985), p[2] + side[2] * x * 0.97))
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.045, 8, false)
  return g
}

function mergeGeometries(list: THREE.BufferGeometry[]) {
  const pos: number[] = []
  const uv: number[] = []
  const nor: number[] = []
  const col: number[] = []
  const idx: number[] = []
  let offset = 0
  for (const g of list) {
    const p = g.getAttribute('position')
    const u = g.getAttribute('uv')
    const n = g.getAttribute('normal')
    const c = g.getAttribute('color')
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      uv.push(u.getX(i), u.getY(i))
      nor.push(n.getX(i), n.getY(i), n.getZ(i))
      col.push(c ? c.getX(i) : 1, c ? c.getY(i) : 1, c ? c.getZ(i) : 1)
    }
    const ix = g.getIndex()!
    for (let i = 0; i < ix.count; i++) idx.push(ix.getX(i) + offset)
    offset += p.count
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  return g
}

/** Stations along the tunnel (for the dev page and screenshots). */
export function axoneStations(): Station[] {
  const st = (id: string, s: number, lens = 28): Station => {
    const a = axonePoint(s, 1.6)
    const b = axonePoint(Math.min(AXONE.length + 3, s + 3.5), 1.5)
    return { id, eye: a.p, look: b.p, lens, next: [] }
  }
  const list = [st('in', 0.3), st('mid', 6.5), st('out', 11.5)]
  list[0].next = [{ to: 'mid' }]
  list[1].next = [{ to: 'out' }]
  return list
}

/** Eye and gaze paths through the whole tunnel, for walks. */
export function axonePath(from: number, to: number): { eye: Vec3[]; look: Vec3[] } {
  const eye: Vec3[] = []
  const look: Vec3[] = []
  const n = 8
  for (let i = 0; i <= n; i++) {
    const s = from + ((to - from) * i) / n
    eye.push(axonePoint(s, 1.6).p)
    look.push(axonePoint(Math.min(AXONE.length + 4, s + 3.5), 1.5).p)
  }
  return { eye, look }
}
