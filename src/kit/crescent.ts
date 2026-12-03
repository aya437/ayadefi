// The crescent, drawn once. Used by the 3D shape, the SVG icon, the favicon and the loader.

/** Outline of a waning moon (lit on the left). phase 0 = thin crescent, 1 = full moon. Unit radius. */
export function crescentPoints(phase = 0.22, steps = 48): [number, number][] {
  const pts: [number, number][] = []
  const k = 1 - 2 * Math.min(0.999, Math.max(0.001, phase))
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / steps
    pts.push([-Math.cos(a), Math.sin(a)])
  }
  for (let i = steps; i >= 0; i--) {
    const a = -Math.PI / 2 + (Math.PI * i) / steps
    pts.push([-Math.cos(a) * k, Math.sin(a)])
  }
  return pts
}

/** SVG path (y down) in a 0..100 box. */
export function crescentPath(phase = 0.22) {
  return (
    crescentPoints(phase, 32)
      .map(([x, y], i) => `${i ? 'L' : 'M'}${(50 + x * 46).toFixed(1)} ${(50 - y * 46).toFixed(1)}`)
      .join('') + 'Z'
  )
}
