// The museum core. The only code that writes saved progress.
import { create } from 'zustand'
import {
  answerRecall,
  completeTrial,
  initialProgress,
  parseProgress,
  placeObject,
  startGrandOubli,
  STORAGE_KEY,
  type Branch,
  type Decision,
  type Level,
  type Progress,
  type RoomId,
  type TrialId,
} from './progress'

const isDev = () => typeof location !== 'undefined' && location.pathname.startsWith('/dev/')
const storageKey = () => (isDev() ? `dev:${STORAGE_KEY}` : STORAGE_KEY)

function safeStorage(): Storage | null {
  try {
    const s = window.localStorage
    const k = '__dc_test__'
    s.setItem(k, '1')
    s.removeItem(k)
    return s
  } catch {
    return null
  }
}

function load(): Progress {
  const s = typeof window === 'undefined' ? null : safeStorage()
  const saved = parseProgress(s?.getItem(storageKey()) ?? null)
  if (!saved) return initialProgress()
  return { ...saved, visits: saved.visits + 1 }
}

function save(p: Progress) {
  try {
    safeStorage()?.setItem(storageKey(), JSON.stringify(p))
  } catch {
    /* storage full or blocked: the game continues in memory */
  }
}

interface ProgressStore {
  p: Progress
  /** jury mode (?jury=1): every door open, progress untouched */
  jury: boolean
  /** called by the core quiz only, after a passed quiz */
  setTrialDone(id: TrialId): void
  setLevel(level: Level): void
  collect(b: Branch): void
  visitFuture(b: Branch): void
  hear(id: string): void
  markRefused(id: RoomId): void
  addShards(n: number): void
  spendShards(n: number): boolean
  addDecision(d: Decision): void
  toggleBug(id: string): void
  setRoute(route: RoomId[]): void
  grandOubli(): void
  place(): void
  recall(b: Branch): void
  setWish(text: string): void
  /** "Recommencer": the only real reset */
  restart(): void
  /** dev toolbar only */
  devSetValue(id: TrialId, v: 0 | 1): void
}

export const useProgress = create<ProgressStore>((set, get) => {
  const update = (fn: (p: Progress) => Progress) => {
    const next = fn(get().p)
    if (next === get().p) return
    save(next)
    set({ p: next })
  }
  return {
    p: load(),
    jury: typeof location !== 'undefined' && new URLSearchParams(location.search).get('jury') === '1',
    setTrialDone: (id) => update((p) => completeTrial(p, id)),
    setLevel: (level) => update((p) => (p.level === level ? p : { ...p, level })),
    collect: (b) => update((p) => (p.collected[b] ? p : { ...p, collected: { ...p.collected, [b]: true } })),
    visitFuture: (b) => update((p) => (p.visitedFuture[b] ? p : { ...p, visitedFuture: { ...p.visitedFuture, [b]: true } })),
    hear: (id) => update((p) => (p.heard.includes(id) ? p : { ...p, heard: [...p.heard, id] })),
    markRefused: (id) => update((p) => (p.refused.includes(id) ? p : { ...p, refused: [...p.refused, id] })),
    addShards: (n) => update((p) => ({ ...p, shards: Math.max(0, Math.round(p.shards + n)) })),
    spendShards: (n) => {
      if (get().p.shards < n) return false
      update((p) => ({ ...p, shards: p.shards - n }))
      return true
    },
    addDecision: (d) => update((p) => ({ ...p, register: [...p.register, d] })),
    toggleBug: (id) =>
      update((p) => ({ ...p, bugs: p.bugs.includes(id) ? p.bugs.filter((b) => b !== id) : [...p.bugs, id] })),
    setRoute: (route) => update((p) => ({ ...p, route })),
    grandOubli: () => update(startGrandOubli),
    place: () => update(placeObject),
    recall: (b) => update((p) => answerRecall(p, b)),
    setWish: (text) => update((p) => ({ ...p, wish: text.slice(0, 140) })),
    restart: () => {
      const p = initialProgress()
      save(p)
      set({ p })
    },
    devSetValue: (id, v) => update((p) => ({ ...p, values: { ...p.values, [id]: v } })),
  }
})

// ---------- settings ----------

export interface Settings {
  sound: boolean
  reducedMotion: boolean
  reducedEffects: boolean
  timer: boolean
  quality: 'auto' | 'low' | 'medium' | 'high'
  textSize: 1 | 1.25 | 1.5 | 2
  /** Lune the mascot */
  mascot: { reduced: boolean; silent: boolean; chatter: number; clippy: boolean }
  /** room 2: typing rhythm used as a weak clue */
  typingClues: boolean
  /** warning screen already accepted */
  warned: boolean
}

const SETTINGS_KEY = 'dernier-croissant:settings:v1'
const prefersReduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export const defaultSettings = (): Settings => ({
  sound: false,
  reducedMotion: prefersReduced(),
  reducedEffects: prefersReduced(),
  timer: true,
  quality: 'auto',
  textSize: 1,
  mascot: { reduced: false, silent: false, chatter: 0.5, clippy: false },
  typingClues: true,
  warned: false,
})

function loadSettings(): Settings {
  const d = defaultSettings()
  try {
    const raw = safeStorage()?.getItem(SETTINGS_KEY)
    if (!raw) return d
    const s = JSON.parse(raw)
    if (typeof s !== 'object' || s === null) return d
    return { ...d, ...s, mascot: { ...d.mascot, ...(s.mascot ?? {}) }, sound: false }
  } catch {
    return d
  }
}

interface SettingsStore extends Settings {
  set(patch: Partial<Settings>): void
  setMascot(patch: Partial<Settings['mascot']>): void
}

export const useSettings = create<SettingsStore>((set, get) => {
  const persist = () => {
    try {
      const data: Partial<SettingsStore> = { ...get() }
      delete data.set
      delete data.setMascot
      safeStorage()?.setItem(SETTINGS_KEY, JSON.stringify(data))
    } catch {
      /* ignore */
    }
  }
  return {
    ...loadSettings(),
    set: (patch) => {
      set(patch)
      persist()
    },
    setMascot: (patch) => {
      set({ mascot: { ...get().mascot, ...patch } })
      persist()
    },
  }
})
