import * as THREE from 'three'
import { crescentPoints } from '../crescent'

const cache = new Map<string, THREE.BufferGeometry>()
export function geo<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let g = cache.get(key) as T | undefined
  if (!g) {
    g = make()
    cache.set(key, g)
  }
  return g
}

/** Pointed (gothic) arch outline, base centred on 0, width w, height h. */
export function archPath<T extends THREE.Path>(path: T, w: number, h: number, reverse = false): T {
  const r = w * 0.85 // radius of each arc: < w gives a pointed top
  const spring = Math.max(0, h - Math.sqrt(r * r - (r - w / 2) ** 2)) // height where the arcs start
  const pts: THREE.Vector2[] = []
  pts.push(new THREE.Vector2(-w / 2, 0), new THREE.Vector2(-w / 2, spring))
  const steps = 18
  // left arc: centre at (-w/2 + r, spring)
  const cxL = -w / 2 + r
  const a0 = Math.PI
  const a1 = Math.acos((0 - cxL) / r)
  for (let i = 1; i <= steps; i++) {
    const a = a0 + (a1 - a0) * (i / steps)
    pts.push(new THREE.Vector2(cxL + r * Math.cos(a), spring + r * Math.abs(Math.sin(a))))
  }
  const cxR = w / 2 - r
  const b0 = Math.acos((0 - cxR) / r)
  for (let i = 1; i <= steps; i++) {
    const a = b0 + (0 - b0) * (i / steps)
    pts.push(new THREE.Vector2(cxR + r * Math.cos(a), spring + r * Math.sin(a)))
  }
  pts.push(new THREE.Vector2(w / 2, 0))
  const list = reverse ? pts.reverse() : pts
  path.moveTo(list[0].x, list[0].y)
  list.slice(1).forEach((p) => path.lineTo(p.x, p.y))
  return path
}

/** Arch frame: an outer arch with an inner arch hole, extruded with a soft bevel. */
export function archFrameGeometry(w: number, h: number, thick: number, depth: number) {
  return geo(`archframe:${w}:${h}:${thick}:${depth}`, () => {
    const outer = archPath(new THREE.Shape(), w + thick * 2, h + thick)
    const hole = archPath(new THREE.Path(), w, h, true)
    outer.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(outer, {
      depth,
      bevelEnabled: true,
      bevelThickness: thick * 0.35,
      bevelSize: thick * 0.3,
      bevelSegments: 4,
      curveSegments: 24,
    })
    g.translate(0, 0, -depth / 2)
    g.computeVertexNormals()
    return g
  })
}

/** Flat arch panel (the door leaf or the light inside an opening). */
export function archPanelGeometry(w: number, h: number) {
  return geo(`archpanel:${w}:${h}`, () => new THREE.ShapeGeometry(archPath(new THREE.Shape(), w, h), 24))
}

/** Thin waning crescent, drawn once: the moon, Lune, the Veilleur, the trial room lights (3D and SVG). */
export function crescentShape(phase = 0.25) {
  const pts = crescentPoints(phase)
  const s = new THREE.Shape()
  pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)))
  return s
}

export function crescentGeometry(phase = 0.22, depth = 0.08) {
  const p = Math.round(phase * 40) / 40
  return geo(`crescent:${p}:${depth}`, () => {
    const g = new THREE.ExtrudeGeometry(crescentShape(p), {
      depth,
      bevelEnabled: true,
      bevelThickness: depth * 0.4,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 32,
    })
    g.center()
    return g
  })
}

/** Lathe from a 2D profile (x = radius, y = height). */
export function latheGeometry(key: string, profile: [number, number][], segments = 32) {
  return geo(`lathe:${key}`, () =>
    new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      segments,
    ),
  )
}

export const pedestalGeometry = () =>
  latheGeometry('pedestal', [
    [0, 0], [0.42, 0], [0.44, 0.04], [0.36, 0.1], [0.3, 0.16], [0.27, 0.5], [0.26, 0.86], [0.32, 0.92], [0.38, 0.96], [0.38, 1.0], [0, 1.0],
  ])

export const postGeometry = () =>
  latheGeometry('post', [[0, 0], [0.12, 0], [0.12, 0.03], [0.05, 0.06], [0.03, 0.9], [0.05, 0.93], [0.06, 0.97], [0.04, 1.0], [0, 1.02]], 16)

export const visitorGeometry = () =>
  latheGeometry('visitor', [
    [0, 0], [0.13, 0], [0.16, 0.4], [0.2, 0.9], [0.23, 1.3], [0.17, 1.42], [0.07, 1.48], [0.07, 1.52], [0.11, 1.58], [0.12, 1.67], [0.09, 1.76], [0, 1.79],
  ], 20)

/** Tube along points: ribs, branches, ropes. */
export function tubeGeometry(key: string, points: [number, number, number][], radius: number, segments = 48, radial = 12) {
  return geo(`tube:${key}`, () =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), segments, radius, radial, false),
  )
}

/** Tube whose radius follows a profile along the curve (t from 0 to 1). */
export function profiledTubeGeometry(key: string, points: [number, number, number][], radiusAt: (t: number) => number, segments = 48, radial = 12) {
  return geo(`ptube:${key}`, () => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    const g = new THREE.TubeGeometry(curve, segments, 1, radial, false)
    const pos = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const r = radiusAt(t)
      const c = curve.getPointAt(t)
      for (let j = 0; j <= radial; j++) {
        const k = i * (radial + 1) + j
        v.fromBufferAttribute(pos, k).sub(c).multiplyScalar(r).add(c)
        pos.setXYZ(k, v.x, v.y, v.z)
      }
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
    return g
  })
}

/** Tapered tube: a rib that flows from thick to thin (bone-like). */
export function taperedTubeGeometry(key: string, points: [number, number, number][], r0: number, r1: number, segments = 48) {
  return profiledTubeGeometry(`taper:${key}`, points, (t) => r0 + (r1 - r0) * t, segments, 12)
}

/** The pastry croissant of the museum. Each bite shortens it a little (a clue). */
export function croissantGeometry(bites = 0) {
  const eaten = Math.min(6, bites)
  return geo(`croissant:${eaten}`, () => {
    const pts: [number, number, number][] = []
    const span = Math.PI * 1.25 * (1 - eaten * 0.07)
    for (let i = 0; i <= 16; i++) {
      const a = -Math.PI * 0.625 + (span * i) / 16
      pts.push([Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2])
    }
    const full = 1 - eaten * 0.07
    return profiledTubeGeometry(`croissant-body:${eaten}`, pts, (t) => {
      const u = t * full
      return 0.025 + 0.085 * Math.pow(Math.sin(Math.PI * u), 0.8) * (1 + 0.12 * Math.sin(u * 40))
    }, 64, 14)
  })
}

/** Rounded slab from an extruded rounded rectangle (benches, plaques, desks). */
export function roundedSlabGeometry(w: number, h: number, depth: number, r: number) {
  return geo(`slab:${w}:${h}:${depth}:${r}`, () => {
    const s = new THREE.Shape()
    const x = -w / 2
    const y = -h / 2
    s.moveTo(x + r, y)
    s.lineTo(x + w - r, y)
    s.quadraticCurveTo(x + w, y, x + w, y + r)
    s.lineTo(x + w, y + h - r)
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
    s.lineTo(x + r, y + h)
    s.quadraticCurveTo(x, y + h, x, y + h - r)
    s.lineTo(x, y + r)
    s.quadraticCurveTo(x, y, x + r, y)
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: Math.min(r, depth) * 0.4, bevelSize: Math.min(r, depth) * 0.3, bevelSegments: 3, curveSegments: 8 })
    g.translate(0, 0, -depth / 2)
    return g
  })
}
