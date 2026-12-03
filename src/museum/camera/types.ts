// Shot data (docs/CINEMA.md A). Spaces export a Shotlist; the camera only ever moves between stations.
export type Vec3 = [number, number, number]
export type Ease = 'walk' | 'drift' | 'reveal' | 'heavy'

export interface Leg {
  to: string
  /** extra points the eye passes through */
  via?: Vec3[]
  /** extra points the gaze passes through */
  lookVia?: Vec3[]
  /** forced duration, otherwise from the walking speed */
  seconds?: number
  ease?: Ease
}

export interface Station {
  id: string
  eye: Vec3
  look: Vec3
  /** full-frame focal length in mm */
  lens: number
  focus?: number
  /** degrees the head may turn from the frame */
  headroom?: { yaw: number; pitch: number }
  next: Leg[]
  hotspots?: string[]
  arrival?: 'settle' | 'breathe' | 'still'
  light?: string
  /** portrait phones */
  eyePortrait?: Vec3
  lookPortrait?: Vec3
  /** human name, for keyboard and screen readers */
  label?: string
}

export interface Shotlist {
  space: string
  /** where the visitor arrives */
  start: string
  stations: Station[]
}

/** vertical fov in degrees for a full-frame focal length */
export const lensToFov = (mm: number) => (2 * Math.atan(12 / mm) * 180) / Math.PI
