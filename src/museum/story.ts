// The story director: timed lines, the unlock sequence on the map, the Grand Oubli, small doubts.
import { useEffect } from 'react'
import { memoryLevel, type Progress, type RoomId, type TrialId } from '../core/progress'
import { navigate } from '../core/router'
import { speak } from '../core/speak'
import { useProgress, useSettings } from '../core/store'
import { announce, useUi } from '../core/ui'
import { setHeartLevel, sfx } from '../core/audio'
import { rooms } from '../content/rooms'
import { holdGlitch, playGlitch, releaseGlitch } from '../kit/glitch'
import { flyTo } from './CameraRig'
import { MAP_HOME, roomFacing, roomPosition } from './layout'
import { create } from 'zustand'
import { useMapUi } from './mapUi'

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

// ---------- shared story state (not saved) ----------

interface StoryState {
  /** the unlock pulse travelling along a branch: 0..1 */
  pulse: { trial: TrialId; t: number } | null
  /** Grand Oubli playing: rooms still lit (in lighting order) and the snapshot before forgetting */
  oubli: { from: Progress; lit: RoomId[]; phase: 'door' | 'losing' | 'black' | 'empty' } | null
  skip: (() => void) | null
  set(p: Partial<Omit<StoryState, 'set'>>): void
}

export const useStory = create<StoryState>((set) => ({ pulse: null, oubli: null, skip: null, set: (p) => set(p) }))

/** Memory level of a room, taking the Grand Oubli animation into account. */
export function useRoomMemory(id: RoomId): number {
  const jury = useProgress((s) => s.jury)
  const real = useProgress((s) => memoryLevel(s.p, id, { jury }))
  const oubli = useStory((s) => s.oubli)
  if (!oubli) return real
  if (oubli.phase === 'black' || oubli.phase === 'empty') return 0.05
  return oubli.lit.includes(id) ? memoryLevel(oubli.from, id) : 0.05
}

// ---------- unlock: the pulse leaves the room, runs along the branch, the memory doors react ----------

export async function playUnlockOnMap(id: TrialId) {
  const b = rooms[id].branch
  let skipped = false
  useStory.getState().set({ skip: () => (skipped = true) })
  navigate('/')
  await wait(450)
  const from = roomPosition(id)
  const to = roomPosition(`passe-${b}` as RoomId)
  const mid: [number, number, number] = [(from[0] + to[0]) / 2, 1.5, (from[2] + to[2]) / 2]
  void flyTo({ target: mid, distance: 26, azimuth: roomFacing(id) + Math.PI + 0.6, polar: 0.95 })
  const t0 = performance.now()
  const dur = useSettings.getState().reducedMotion ? 1500 : 4200
  while (!skipped) {
    const t = Math.min(1, (performance.now() - t0) / dur)
    useStory.getState().set({ pulse: { trial: id, t } })
    if (t >= 1) break
    await wait(30)
  }
  useStory.getState().set({ pulse: null, skip: null })
  sfx('door')
}

// ---------- the Grand Oubli (about 25 s), the first time futur-3 opens ----------

const LIGHT_ORDER: RoomId[] = ['salle-1', 'passe-1', 'futur-1', 'salle-2', 'passe-2', 'futur-2', 'salle-3', 'passe-3', 'futur-3']

export async function playGrandOubli() {
  const before = useProgress.getState().p
  if (before.finale !== 'none') return
  // the saved state changes first: a reload in the middle returns to the grey museum with the object
  useProgress.getState().grandOubli()
  const reduced = useSettings.getState().reducedEffects
  let lit = LIGHT_ORDER.filter((r) => memoryLevel(before, r) >= 0.7)
  useStory.getState().set({ oubli: { from: before, lit, phase: 'door' } })
  useMapUi.getState().select(null)
  navigate('/')
  holdGlitch('grand-oubli', 0.25)
  await speak('oubli-1')
  void flyTo(MAP_HOME)
  useStory.getState().set({ oubli: { from: before, lit, phase: 'losing' } })
  void speak('oubli-2')
  // rooms go out one by one, in reverse order
  for (let i = 0; lit.length; i++) {
    lit = lit.slice(0, -1)
    useStory.getState().set({ oubli: { from: before, lit, phase: 'losing' } })
    holdGlitch('grand-oubli', Math.min(0.9, 0.3 + i * 0.07))
    sfx('fail')
    setHeartLevel(1 - i / 9)
    await wait(reduced ? 500 : 1100)
  }
  await speak('oubli-3')
  setHeartLevel(0)
  useStory.getState().set({ oubli: { from: before, lit: [], phase: 'black' } })
  holdGlitch('grand-oubli', 1)
  announce('Le musée a tout oublié.')
  await wait(3000) // three full seconds of black and silence
  releaseGlitch()
  setHeartLevel(0.6)
  useStory.getState().set({ oubli: null })
  // the first page returns, grey and empty, as if nothing had happened
  useUi.getState().set({ panel: null })
  await wait(1500)
  await speak('oubli-4')
}

// ---------- small doubts and timed lines ----------

/** Mounted once by the museum. */
export function useStoryDirector(onMap: boolean, room: RoomId | null) {
  // inactivity on the map: map-2 (once per visit)
  useEffect(() => {
    if (!onMap) return
    const id = setInterval(() => {
      const ui = useUi.getState()
      const p = useProgress.getState().p
      if (!p.level || ui.subtitle || Date.now() - ui.lastActivity < 30000) return
      if (!sessionStorage.getItem('dc:map-2')) {
        sessionStorage.setItem('dc:map-2', '1')
        void speak('map-2')
      }
    }, 2000)
    return () => clearInterval(id)
  }, [onMap])

  // trace: a small doubt, rare, more frequent as the story advances
  useEffect(() => {
    let timer: number
    const schedule = () => {
      const p = useProgress.getState().p
      const done = p.values['salle-1'] + p.values['salle-2'] + p.values['salle-3']
      const ms = (90 - done * 20) * 1000 * (0.6 + Math.random() * 0.8)
      timer = window.setTimeout(() => {
        if (!useUi.getState().glitch && p.finale !== 'forgotten' && !useStory.getState().oubli) void playGlitch('trace', 700, 0.5)
        schedule()
      }, ms)
    }
    schedule()
    return () => clearTimeout(timer)
  }, [])

  // leaving room 3 with the object: Lune begs, for the first time
  useEffect(() => {
    if (room !== 'salle-3') return
    return () => {
      const p = useProgress.getState().p
      if (p.values['salle-3'] === 1 && p.finale === 'none' && !p.heard.includes('s3-6')) void speak('s3-6')
    }
  }, [room])

  // in the grey museum, the first move with the object
  useEffect(() => {
    if (!onMap) return
    const p = useProgress.getState().p
    if (p.finale !== 'forgotten' || p.heard.includes('oubli-5')) return
    const onMove = () => {
      if (useStory.getState().oubli || !useProgress.getState().p.heard.includes('oubli-4')) return
      removeEventListener('pointerdown', onMove)
      void speak('oubli-5')
    }
    addEventListener('pointerdown', onMove)
    return () => removeEventListener('pointerdown', onMove)
  }, [onMap])
}

