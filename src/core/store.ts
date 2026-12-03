// The museum core. The only code that writes saved progress.
import { create } from 'zustand'
import {
  answerRecall,
  completeTrial,
  initialProgress,
  OLD_STORAGE_KEYS,
  parseProgress,
  placeLamp,
  startGrandOubli,
  STORAGE_KEY,
  visitRoom,
  writeLetter,
  type Branch,
  type Fading,
  type Language,
  type Letter,
  type Level,
  type MemoryId,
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
  // saves from the old story cannot be read: they are dropped and the visit starts again
  OLD_STORAGE_KEYS.forEach((k) => {
    s?.removeItem(k)
    s?.removeItem(`dev:${k}`)
  })
  return parseProgress(s?.getItem(storageKey()) ?? null) ?? initialProgress()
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
  /** jury mode (?jury=1): every door open, progress untouched, no Grand Oubli */
  jury: boolean
  /** called by the core only, when a trial calls complete() (and its optional quiz is passed) */
  setTrialDone(id: TrialId): void
  setLevel(level: Level): void
  setFading(f: Fading): void
  setLanguage(l: Language): void
  /** the « Laissez-passer » from the front desk */
  takePass(): void
  visit(id: MemoryId): void
  hear(id: string): void
  markRefused(id: RoomId): void
  grandOubli(): void
  placeLamp(): void
  recall(b: Branch): void
  writeLetter(l: Omit<Letter, 'date'>): void
  /** "Recommencer": the only real reset */
  restart(): void
  /** dev toolbar only */
  devSetValue(id: TrialId, v: 0 | 1): void
}

/** The notebook prints the date and hour a room was first remembered: kept as `at:<room>:<iso>` in `heard`. */
function stamp(p: Progress, id: RoomId): Progress {
  if (p.heard.some((h) => h.startsWith(`at:${id}:`))) return p
  return { ...p, heard: [...p.heard, `at:${id}:${new Date().toISOString()}`] }
}

export function rememberedAt(p: Progress, id: RoomId): Date | null {
  const h = p.heard.find((x) => x.startsWith(`at:${id}:`))
  return h ? new Date(h.slice(`at:${id}:`.length)) : null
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
    setTrialDone: (id) => update((p) => stamp(completeTrial(p, id), id)),
    setLevel: (level) => update((p) => (p.level === level ? p : { ...p, level })),
    setFading: (fading) => update((p) => (p.fading === fading ? p : { ...p, fading })),
    setLanguage: (language) => update((p) => (p.language === language ? p : { ...p, language })),
    takePass: () => update((p) => (p.pass ? p : { ...p, pass: true })),
    // judges walking with ?jury=1 leave the visitor's progress untouched
    visit: (id) => (get().jury ? undefined : update((p) => stamp(visitRoom(p, id), id))),
    hear: (id) => update((p) => (p.heard.includes(id) ? p : { ...p, heard: [...p.heard, id] })),
    markRefused: (id) => update((p) => (p.refused.includes(id) ? p : { ...p, refused: [...p.refused, id] })),
    grandOubli: () => update(startGrandOubli),
    placeLamp: () => update(placeLamp),
    recall: (b) => update((p) => answerRecall(p, b)),
    writeLetter: (l) => update((p) => writeLetter(p, l)),
    restart: () => {
      const p = initialProgress()
      save(p)
      set({ p })
    },
    devSetValue: (id, v) =>
      update((p) => ({ ...p, values: { ...p.values, [id]: v }, lampFound: id === 'salle-3' && v === 1 ? true : p.lampFound })),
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
    delete s.mascot
    return { ...d, ...s, sound: false }
  } catch {
    return d
  }
}

interface SettingsStore extends Settings {
  set(patch: Partial<Settings>): void
}

export const useSettings = create<SettingsStore>((set, get) => {
  const persist = () => {
    try {
      const data: Partial<SettingsStore> = { ...get() }
      delete data.set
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
  }
})
