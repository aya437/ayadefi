// Critically damped springs, frame-rate independent (exact solution, no overshoot).

/** One step of a critically damped spring towards target. smooth = time to mostly arrive, in seconds. */
export function springStep(x: number, v: number, target: number, smooth: number, dt: number): [number, number] {
  if (smooth <= 0) return [target, 0]
  const omega = 2 / smooth
  const e = Math.exp(-omega * dt)
  const d = x - target
  const temp = (v + omega * d) * dt
  return [target + (d + temp) * e, (v - omega * temp) * e]
}

export class Spring3 {
  x: [number, number, number]
  v: [number, number, number] = [0, 0, 0]
  constructor(x: [number, number, number], public smooth: number) {
    this.x = [...x]
  }
  step(target: readonly number[], dt: number) {
    for (let i = 0; i < 3; i++) [this.x[i], this.v[i]] = springStep(this.x[i], this.v[i], target[i], this.smooth, dt)
    return this.x
  }
  snap(x: readonly number[]) {
    this.x = [x[0], x[1], x[2]]
    this.v = [0, 0, 0]
  }
}
