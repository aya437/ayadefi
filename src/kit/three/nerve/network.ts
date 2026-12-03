// A nerve network in the scene: merged geometry (few draw calls) with distance-along-path attributes,
// impulses computed in the shader from a small data texture (24 slots). fire() travels the real route
// and always calls onArrive where it lands. Frame-rate independent: everything is a function of the clock.
import * as THREE from 'three'
import { plan, type NerveGraph, type Plan, type V3 } from './graph'

export const SLOTS = 24

export interface Pulse {
  slot: number
  t0: number
  plan: Plan
  strength: number
  /** grey, dying signal: stops before its target */
  lost: boolean
}

interface Arrival {
  at: number
  node: number
  cb: (node: number) => void
}

export class NerveNetwork {
  readonly graph: NerveGraph
  readonly texture: THREE.DataTexture
  /** the network clock, seconds (advanced by tick) */
  time = 0
  pulses: Pulse[] = []
  private data: Float32Array
  private next = 0
  private arrivals: Arrival[] = []
  /** listeners for every node reached (lamps, doors) */
  onNode: ((node: number, pulse: Pulse) => void) | null = null

  constructor(graph: NerveGraph) {
    this.graph = graph
    const w = Math.max(1, graph.edges.length)
    this.data = new Float32Array(w * SLOTS * 4)
    this.texture = new THREE.DataTexture(this.data, w, SLOTS, THREE.RGBAFormat, THREE.FloatType)
    this.texture.minFilter = this.texture.magFilter = THREE.NearestFilter
    this.texture.needsUpdate = true
  }

  /**
   * Send an impulse from a node. `to`: only the route to it; otherwise a wave into every branch.
   * speed: 7 m/s near the visitor, up to 25 far away (pass the distance to the camera).
   */
  fire(from: number, o: { to?: number; strength?: number; distance?: number; reach?: number; lost?: boolean; onArrive?: (node: number) => void } = {}) {
    const speed = Math.max(7, Math.min(25, 7 + ((o.distance ?? 0) - 8) * 0.6))
    const p = plan(this.graph, from, { to: o.to, speed, reach: o.reach })
    if (!p.legs.length) return null
    const slot = this.next
    this.next = (this.next + 1) % SLOTS
    this.pulses = this.pulses.filter((x) => x.slot !== slot)
    const w = this.graph.edges.length
    for (let e = 0; e < w; e++) this.data[(slot * w + e) * 4 + 3] = 0
    const strength = o.strength ?? 1
    for (const l of p.legs) {
      const i = (slot * w + l.edge) * 4
      this.data[i] = this.time + l.start
      this.data[i + 1] = l.dir
      this.data[i + 2] = l.speed
      this.data[i + 3] = o.lost ? -strength : strength
    }
    this.texture.needsUpdate = true
    const pulse: Pulse = { slot, t0: this.time, plan: p, strength, lost: !!o.lost }
    this.pulses.push(pulse)
    for (const [node, t] of p.arrivals) {
      if (node === from) continue
      const cb = (n: number) => {
        this.onNode?.(n, pulse)
        if (o.to === undefined || n === o.to) o.onArrive?.(n)
      }
      this.arrivals.push({ at: this.time + t, node, cb })
    }
    return pulse
  }

  tick(dt: number) {
    this.time += Math.min(dt, 0.1)
    if (!this.arrivals.length) return
    const due = this.arrivals.filter((a) => a.at <= this.time)
    if (!due.length) return
    this.arrivals = this.arrivals.filter((a) => a.at > this.time)
    for (const a of due) a.cb(a.node)
    // forget pulses long gone (tails are 1.5 m, a few seconds at most)
    this.pulses = this.pulses.filter((p) => this.time - p.t0 < p.plan.duration + 3)
  }

  /** World position of a pulse head now (for the few moving lights), or null when it has finished. */
  head(p: Pulse): V3 | null {
    const t = this.time - p.t0
    let best: { leg: (typeof p.plan.legs)[number]; into: number } | null = null
    for (const leg of p.plan.legs) {
      const into = (t - leg.start) * leg.speed
      const len = this.graph.edges[leg.edge].length
      if (into >= 0 && into <= len) best = { leg, into }
    }
    if (!best) return null
    const e = this.graph.edges[best.leg.edge]
    return pointAt(e.points, best.leg.dir > 0 ? best.into : e.length - best.into)
  }
}

export function pointAt(pts: V3[], d: number): V3 {
  let acc = 0
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])
    if (acc + seg >= d) {
      const k = seg ? (d - acc) / seg : 0
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k, pts[i - 1][2] + (pts[i][2] - pts[i - 1][2]) * k]
    }
    acc += seg
  }
  return pts[pts.length - 1]
}

/** GLSL: the light of every impulse at this point of the network. Needs aEdge, aS, aLen varyings. */
export const PULSE_GLSL = /* glsl */ `
uniform sampler2D uPulseTex;
uniform float uPulseW;
uniform float uNerveTime;
uniform float uReduced;
vec3 nervePulse(float edge, float s, float len) {
  vec3 col = vec3(0.0);
  for (int j = 0; j < ${SLOTS}; j++) {
    vec4 p = texture2D(uPulseTex, vec2((edge + 0.5) / uPulseW, (float(j) + 0.5) / ${SLOTS}.0));
    if (p.a == 0.0) continue;
    float lost = step(p.a, 0.0);
    float k = abs(p.a);
    float pos = p.g > 0.0 ? s : len - s;
    float head = (uNerveTime - p.r) * p.b;
    float d = head - pos;
    if (d < -0.02) continue;
    if (uReduced > 0.5) {
      // reduced motion: the path warms slowly, no moving head
      float w = smoothstep(0.0, 1.5, uNerveTime - p.r) * (1.0 - smoothstep(2.0, 4.0, uNerveTime - p.r));
      col += vec3(1.0, 0.55, 0.18) * w * 1.2 * k;
      continue;
    }
    float hot = smoothstep(-0.02, 0.0, d) * (1.0 - smoothstep(0.0, 0.15, d));
    float body = exp(-max(d, 0.0) / 0.55);
    float tail = exp(-max(d, 0.0) / 1.5) * 0.35;
    vec3 amber = vec3(1.0, 0.52, 0.16);
    vec3 white = vec3(1.0, 0.93, 0.82);
    vec3 cold = vec3(0.55, 0.6, 0.68);
    vec3 c = white * hot * 7.0 + amber * (body * 2.6 + tail);
    // a lost signal turns grey and fades as it goes
    c = mix(c, cold * (hot * 2.0 + body * 0.8) * max(0.0, 1.0 - head / 6.0), lost);
    col += c * k;
  }
  return col;
}
`
