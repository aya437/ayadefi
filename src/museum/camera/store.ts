// Where the camera is and where it is going. Only stations and walks: no orbit, no zoom.
import { create } from 'zustand'
import { spline, type Spline } from './spline'
import { profile, walkDuration, type Profile } from './walk'
import type { Ease, Leg, Shotlist, Station, Vec3 } from './types'

export interface Pose {
  eye: Vec3
  look: Vec3
  lens: number
}

export interface Walk {
  to: string | null
  eye: Spline
  look: Spline
  lensFrom: number
  lensTo: number
  prof: Profile
  /** length the profile was built for */
  length: number
  /** walk clock, seconds */
  tau: number
  duration: number
  /** the visitor drives it with the wheel or touch */
  scrub: boolean
  ease: Ease
  /** called once on arrival */
  onArrive?: () => void
}

interface CamStore {
  shotlist: Shotlist | null
  station: string | null
  /** the station we came from (↓ walks back) */
  previous: string | null
  walk: Walk | null
  /** the pose the rig is heading to when idle (also the current pose for jumps) */
  rest: Pose
  /** bumps when the camera must jump without easing (space change, ?station=) */
  snapKey: number
  /** freeze the frame: no breath, no input (screenshots) */
  frozen: boolean
  /** reduced motion: cut with a dissolve instead of walking */
  cut: boolean
  setShotlist(s: Shotlist, start?: string): void
  goTo(id: string, opts?: { scrub?: boolean; onArrive?: () => void }): boolean
  walkPose(to: Pose, opts?: { via?: Vec3[]; lookVia?: Vec3[]; seconds?: number; ease?: Ease; onArrive?: () => void; to?: string | null }): void
  snap(p: Pose, station?: string | null): void
  set(p: Partial<CamStore>): void
}

export const stationOf = (s: Shotlist | null, id: string | null) => s?.stations.find((x) => x.id === id) ?? null
export const poseOf = (st: Station, portrait = false): Pose => ({
  eye: (portrait && st.eyePortrait) || st.eye,
  look: (portrait && st.lookPortrait) || st.look,
  lens: st.lens,
})

/** the live pose, written by the rig every frame (read by walks that start mid-move) */
export const live: Pose & { speed: number } = { eye: [0, 1.6, 4], look: [0, 1.6, 0], lens: 35, speed: 0 }
export const isPortrait = () => typeof window !== 'undefined' && window.innerWidth < window.innerHeight

export const useCamera = create<CamStore>((set, get) => ({
  shotlist: null,
  station: null,
  previous: null,
  walk: null,
  rest: { eye: [0, 1.6, 4], look: [0, 1.6, 0], lens: 35 },
  snapKey: 0,
  frozen: false,
  cut: false,
  setShotlist: (s, start) => {
    const st = stationOf(s, start ?? s.start) ?? s.stations[0]
    const pose = poseOf(st, isPortrait())
    set({ shotlist: s, station: st.id, previous: null, walk: null, rest: pose, snapKey: get().snapKey + 1 })
  },
  goTo: (id, opts = {}) => {
    const { shotlist, station } = get()
    const target = stationOf(shotlist, id)
    if (!target) return false
    const from = stationOf(shotlist, station)
    const leg: Leg | undefined = from?.next.find((l) => l.to === id) ?? target.next.find((l) => l.to === from?.id)
    const backwards = !!leg && leg.to !== id
    const via = leg?.via ? (backwards ? [...leg.via].reverse() : leg.via) : undefined
    const lookVia = leg?.lookVia ? (backwards ? [...leg.lookVia].reverse() : leg.lookVia) : undefined
    get().walkPose(poseOf(target, isPortrait()), { via, lookVia, seconds: leg?.seconds, ease: leg?.ease, to: id, onArrive: opts.onArrive })
    const w = get().walk
    if (w && opts.scrub) set({ walk: { ...w, scrub: true } })
    set({ previous: station })
    return true
  },
  walkPose: (to, opts = {}) => {
    if (get().cut) {
      set({ rest: to, walk: null, station: opts.to ?? null, snapKey: get().snapKey + 1 })
      opts.onArrive?.()
      return
    }
    const eye = spline([live.eye, ...(opts.via ?? []), to.eye])
    const look = spline([live.look, ...(opts.lookVia ?? []), to.look])
    // the gaze path can be long (turning the head); walking time follows the body, with a floor for turns
    const length = Math.max(eye.length, look.length * 0.18)
    const prof = profile(length, opts.ease ?? 'walk', opts.seconds)
    set({
      walk: {
        to: opts.to ?? null,
        eye,
        look,
        lensFrom: live.lens,
        lensTo: to.lens,
        prof,
        length,
        tau: 0,
        duration: walkDuration(prof),
        scrub: false,
        ease: opts.ease ?? 'walk',
        onArrive: opts.onArrive,
      },
      rest: to,
    })
  },
  snap: (p, station = null) => set({ rest: p, walk: null, station, snapKey: get().snapKey + 1 }),
  set: (p) => set(p),
}))

/** Promise form for sequences and story code. */
export function walkTo(id: string) {
  return new Promise<void>((resolve) => {
    if (!useCamera.getState().goTo(id, { onArrive: resolve })) resolve()
  })
}
