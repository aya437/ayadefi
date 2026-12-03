// The one camera system. Google-Maps-like: drag to pan (or orbit in rooms), wheel/pinch to zoom,
// flights that ease and can always be interrupted. The camera never goes below the floor or through walls
// (limits per view), and never turns suddenly.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { create } from 'zustand'
import { useSettings } from '../core/store'

export interface CamGoal {
  target: [number, number, number]
  distance: number
  azimuth: number // radians around Y
  polar: number // radians from the vertical
}

export interface CamLimits {
  minDistance: number
  maxDistance: number
  minPolar: number
  maxPolar: number
  /** pan area: target stays within this radius of `center` */
  panRadius: number
  center: [number, number, number]
  /** 'pan' = drag moves on the ground (map); 'orbit' = drag turns around the target (rooms) */
  drag: 'pan' | 'orbit'
}

interface CamStore {
  goal: CamGoal
  limits: CamLimits
  flying: boolean
  /** set by flights; resolved on arrival or interruption */
  onArrive: ((arrived: boolean) => void) | null
  set(patch: Partial<Omit<CamStore, 'set'>>): void
}

const defaultLimits: CamLimits = { minDistance: 4, maxDistance: 80, minPolar: 0.25, maxPolar: 1.35, panRadius: 40, center: [0, 0, 0], drag: 'pan' }

export const useCam = create<CamStore>((set) => ({
  goal: { target: [0, 0, 0], distance: 50, azimuth: 0.6, polar: 1.0 },
  limits: defaultLimits,
  flying: false,
  onArrive: null,
  set: (patch) => set(patch),
}))

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function bounded(g: CamGoal, l: CamLimits): CamGoal {
  const t = new THREE.Vector3(...g.target)
  const c = new THREE.Vector3(...l.center)
  const off = t.clone().sub(c)
  off.y = 0
  if (off.length() > l.panRadius) off.setLength(l.panRadius)
  return {
    target: [c.x + off.x, g.target[1], c.z + off.z],
    distance: clamp(g.distance, l.minDistance, l.maxDistance),
    azimuth: g.azimuth,
    polar: clamp(g.polar, l.minPolar, l.maxPolar),
  }
}

/** Interrupt any flight (user input). */
function interrupt() {
  const s = useCam.getState()
  if (s.flying) {
    s.onArrive?.(false)
    s.set({ flying: false, onArrive: null })
  }
}

/** Fly to a goal. Resolves true on arrival, false if interrupted. Instant with reduced motion. */
export function flyTo(goal: Partial<CamGoal>, limits?: Partial<CamLimits>): Promise<boolean> {
  interrupt()
  const s = useCam.getState()
  const l = { ...s.limits, ...limits }
  const g = bounded({ ...s.goal, ...goal }, l)
  return new Promise((resolve) => {
    s.set({ goal: g, limits: l, flying: true, onArrive: resolve })
    if (useSettings.getState().reducedMotion) snapNext = true
  })
}

/** Set a view immediately (no flight). */
export function setView(goal: CamGoal, limits: Partial<CamLimits> = {}) {
  interrupt()
  const l = { ...defaultLimits, ...limits }
  useCam.getState().set({ goal: bounded(goal, l), limits: l })
  snapNext = true
}

export function nudge(d: Partial<{ pan: [number, number]; zoom: number; azimuth: number; polar: number }>) {
  interrupt()
  const { goal, limits } = useCam.getState()
  const g = { ...goal }
  if (d.pan) {
    const [dx, dz] = d.pan
    const s = Math.sin(g.azimuth)
    const c = Math.cos(g.azimuth)
    g.target = [g.target[0] + dx * c + dz * s, g.target[1], g.target[2] - dx * s + dz * c]
  }
  if (d.zoom) g.distance *= d.zoom
  if (d.azimuth) g.azimuth += d.azimuth
  if (d.polar) g.polar += d.polar
  useCam.getState().set({ goal: bounded(g, limits) })
}

let snapNext = false

/** Mount once inside the Canvas. Reads input from the canvas element. */
export function CameraRig({ frozen = false }: { frozen?: boolean }) {
  const { camera, gl } = useThree()
  const cur = useRef<CamGoal>({ ...useCam.getState().goal })
  useEffect(() => {
    if (frozen) return
    const el = gl.domElement
    const pointers = new Map<number, { x: number; y: number }>()
    let pinch = 0
    const down = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      el.setPointerCapture(e.pointerId)
      interrupt()
    }
    const move = (e: PointerEvent) => {
      const old = pointers.get(e.pointerId)
      if (!old) return
      const now = { x: e.clientX, y: e.clientY }
      pointers.set(e.pointerId, now)
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinch) nudge({ zoom: pinch / d })
        pinch = d
        return
      }
      const dx = now.x - old.x
      const dy = now.y - old.y
      const { limits, goal } = useCam.getState()
      if (limits.drag === 'pan') {
        const k = goal.distance / el.clientHeight
        nudge({ pan: [-dx * k * 1.2, -dy * k * 1.2] })
      } else {
        nudge({ azimuth: -dx * 0.005, polar: -dy * 0.004 })
      }
    }
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId)
      pinch = 0
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      nudge({ zoom: Math.exp(e.deltaY * 0.0012) })
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    el.style.touchAction = 'none'
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl, frozen])

  useFrame((_, dt) => {
    const s = useCam.getState()
    const g = s.goal
    const c = cur.current
    // frame-rate independent easing; slower during flights for a calm move
    const k = snapNext ? 1 : 1 - Math.exp(-dt * (s.flying ? 2.6 : 9))
    snapNext = false
    c.target = c.target.map((v, i) => v + (g.target[i] - v) * k) as CamGoal['target']
    c.distance += (g.distance - c.distance) * k
    // shortest way around for the azimuth: never a sudden turn
    let da = g.azimuth - c.azimuth
    da = Math.atan2(Math.sin(da), Math.cos(da))
    c.azimuth += da * k
    c.polar += (g.polar - c.polar) * k
    // during a long flight, rise above the architecture instead of crossing it
    if (s.flying) {
      const travel = Math.hypot(c.target[0] - g.target[0], c.target[2] - g.target[2])
      if (travel > 4 && c.polar > 0.85) c.polar += (0.85 - c.polar) * k
    }
    const sinP = Math.sin(c.polar)
    camera.position.set(
      c.target[0] + c.distance * sinP * Math.sin(c.azimuth),
      Math.max(0.4, c.target[1] + c.distance * Math.cos(c.polar)),
      c.target[2] + c.distance * sinP * Math.cos(c.azimuth),
    )
    camera.lookAt(c.target[0], c.target[1], c.target[2])
    if (s.flying) {
      const err =
        Math.abs(c.distance - g.distance) / Math.max(1, g.distance) +
        Math.abs(da) +
        Math.abs(c.polar - g.polar) +
        Math.hypot(c.target[0] - g.target[0], c.target[2] - g.target[2]) / Math.max(1, g.distance)
      if (err < 0.01) {
        s.onArrive?.(true)
        s.set({ flying: false, onArrive: null })
      }
    }
  })
  return null
}

/** Current eased camera state (for the minimap). */
export const camTarget = () => useCam.getState().goal.target
