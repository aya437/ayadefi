// Pure unlock logic. The only place that decides which door is open.
// Everything here is derived from a few saved values: never store a door state.

export type TrialId = 'salle-1' | 'salle-2' | 'salle-3'
export type MemoryId = 'passe-1' | 'passe-2' | 'passe-3' | 'futur-1' | 'futur-2' | 'futur-3'
export type RoomId = TrialId | MemoryId
export type Branch = 1 | 2 | 3
export type Bit = 0 | 1
export type Level = 'facile' | 'moyen' | 'difficile'
/** how fast exhibits lose detail (DIRECTION §7) */
export type Fading = 'normale' | 'lente' | 'arretee'
export type Finale = 'none' | 'forgotten' | 'restored'
export type Language = 'fr' | 'en' | 'ar'

export const TRIALS: TrialId[] = ['salle-1', 'salle-2', 'salle-3']
export const ROOMS: RoomId[] = ['salle-1', 'passe-1', 'futur-1', 'salle-2', 'passe-2', 'futur-2', 'salle-3', 'passe-3', 'futur-3']
export const MEMORIES: MemoryId[] = ['passe-1', 'futur-1', 'passe-2', 'futur-2', 'passe-3', 'futur-3']
export const BRANCHES: Branch[] = [1, 2, 3]
export const LETTER_MAX = 280
export const NAME_MAX = 40

/** The letter to 2046, written in the Vault, kept on the device only. */
export interface Letter {
  text: string
  /** id of the chosen action card, or null */
  card: string | null
  name: string
  /** ISO date of the stamp */
  date: string
}

export interface Progress {
  version: 2
  values: Record<TrialId, Bit>
  /** memory rooms the visitor walked into (outside the Grand Oubli) */
  visited: MemoryId[]
  level: Level | null
  fading: Fading
  /** « Laissez-passer »: free visit, every door open, the story still works */
  pass: boolean
  finale: Finale
  /** the 20 W lamp, found when the last brick of trial 3 breaks */
  lampFound: boolean
  /** the lamp set down in the Vault during the Grand Oubli */
  lampPlaced: boolean
  /** one remembered answer per wing during the Grand Oubli */
  recalls: Record<Branch, boolean>
  letter: Letter | null
  language: Language
  /** ids of every voice line already heard (notebook, one-time triggers) */
  heard: string[]
  /** rooms the refus scene already played for (first time is long) */
  refused: RoomId[]
  /** when the visitor first arrived (printed on the ticket) */
  arrivedAt: string
}

export function initialProgress(now = new Date()): Progress {
  return {
    version: 2,
    values: { 'salle-1': 0, 'salle-2': 0, 'salle-3': 0 },
    visited: [],
    level: null,
    fading: 'normale',
    pass: false,
    finale: 'none',
    lampFound: false,
    lampPlaced: false,
    recalls: { 1: false, 2: false, 3: false },
    letter: null,
    language: 'fr',
    heard: [],
    refused: [],
    arrivedAt: now.toISOString(),
  }
}

export const branchOf = (id: RoomId): Branch => Number(id.slice(-1)) as Branch
export const trialOf = (b: Branch): TrialId => `salle-${b}` as TrialId
export const passeOf = (b: Branch): MemoryId => `passe-${b}` as MemoryId
export const futurOf = (b: Branch): MemoryId => `futur-${b}` as MemoryId
export const kindOf = (id: RoomId): 'trial' | 'passe' | 'futur' =>
  id.startsWith('salle') ? 'trial' : id.startsWith('passe') ? 'passe' : 'futur'

/** Complete a trial: the only way a value goes from 0 to 1. Idempotent. Trial 3 gives the lamp. */
export function completeTrial(p: Progress, id: TrialId): Progress {
  if (p.values[id] === 1) return p
  return { ...p, values: { ...p.values, [id]: 1 }, lampFound: p.lampFound || id === 'salle-3' }
}

/** Walking into a memory room. Ignored during the Grand Oubli (the grey rooms are empty shells). */
export function visitRoom(p: Progress, id: MemoryId): Progress {
  if (p.finale === 'forgotten' || p.visited.includes(id)) return p
  return { ...p, visited: [...p.visited, id] }
}

/** Values the interface shows. During the Grand Oubli they all look like 0, the real ones are kept. */
export function displayedValues(p: Progress): Record<TrialId, Bit> {
  if (p.finale === 'forgotten') return { 'salle-1': 0, 'salle-2': 0, 'salle-3': 0 }
  return p.values
}

export type DoorState =
  | 'open'
  /** visible shape, dark, the refus scene plays when entered */
  | 'locked'
  /** futur-N when the trial is done but passe-N not visited: light under the door */
  | 'ajar'
  /** during the Grand Oubli: grey empty shell */
  | 'shell'

export interface DoorOptions {
  /** ?jury=1, or the visitor's « Laissez-passer » */
  jury?: boolean
}

const freeVisit = (p: Progress, opts: DoorOptions) => !!opts.jury || p.pass

export function doorState(p: Progress, id: RoomId, opts: DoorOptions = {}): DoorState {
  if (p.finale === 'forgotten') return id === 'futur-3' ? 'open' : 'shell'
  if (freeVisit(p, opts)) return 'open'
  const b = branchOf(id)
  switch (kindOf(id)) {
    case 'trial':
      if (id === 'salle-3') return p.values['salle-1'] === 1 && p.values['salle-2'] === 1 ? 'open' : 'locked'
      return 'open'
    case 'passe':
      return p.values[trialOf(b)] === 1 ? 'open' : 'locked'
    case 'futur':
      if (p.values[trialOf(b)] !== 1) return 'locked'
      return p.visited.includes(passeOf(b)) ? 'open' : 'ajar'
  }
}

export const canEnter = (p: Progress, id: RoomId, opts: DoorOptions = {}) => {
  const s = doorState(p, id, opts)
  return s === 'open' || s === 'shell'
}

/**
 * Opening futur-3 for the first time starts the Grand Oubli. The visitor's own pass keeps the story;
 * ?jury=1 skips it so judges can look at every room.
 */
export function shouldStartGrandOubli(p: Progress, id: RoomId, opts: DoorOptions = {}): boolean {
  return id === 'futur-3' && p.finale === 'none' && !opts.jury && doorState(p, id) === 'open'
}

/** Everything is forgotten. Real data is untouched; the lamp is the one thing that stays (found now if it was not). */
export function startGrandOubli(p: Progress): Progress {
  if (p.finale !== 'none') return p
  return { ...p, finale: 'forgotten', lampFound: true, lampPlaced: false, recalls: { 1: false, 2: false, 3: false } }
}

/** The lamp set down in the Vault: the recalls can start. */
export function placeLamp(p: Progress): Progress {
  if (p.finale !== 'forgotten' || !p.lampFound || p.lampPlaced) return p
  return { ...p, lampPlaced: true }
}

/** One wing remembered. The three together end the Grand Oubli. */
export function answerRecall(p: Progress, b: Branch): Progress {
  if (p.finale !== 'forgotten' || p.recalls[b]) return p
  const recalls = { ...p.recalls, [b]: true }
  const done = recalls[1] && recalls[2] && recalls[3]
  return { ...p, recalls, finale: done ? 'restored' : p.finale }
}

/** The letter, trimmed to its limits. Only after the museum is restored. */
export function writeLetter(p: Progress, l: Omit<Letter, 'date'>, now = new Date()): Progress {
  if (p.finale !== 'restored') return p
  const text = l.text.trim().slice(0, LETTER_MAX)
  if (!text) return p
  return { ...p, letter: { text, card: l.card, name: l.name.trim().slice(0, NAME_MAX), date: now.toISOString() } }
}

/** 0 to 1: drives the moon symbol and the chandelier. Full only at dawn. */
export function moonPhase(p: Progress): number {
  if (p.finale === 'restored') return 1
  if (p.finale === 'forgotten') {
    const r = (Number(p.recalls[1]) + Number(p.recalls[2]) + Number(p.recalls[3])) / 3
    return r * 0.85
  }
  const v = displayedValues(p)
  return 0.08 + 0.25 * (v['salle-1'] + v['salle-2'] + v['salle-3'])
}

/** 0 = forgotten (grey, dust), 1 = alive. Feeds the 3D memory uniform of a room. */
export function memoryLevel(p: Progress, id: RoomId, opts: DoorOptions = {}): number {
  if (p.finale === 'restored') return 1
  if (p.finale === 'forgotten') {
    const b = branchOf(id)
    return p.recalls[b] ? 1 : id === 'futur-3' ? 0.25 : 0.05
  }
  const s = doorState(p, id, opts)
  if (s === 'open') return kindOf(id) === 'trial' && p.values[id as TrialId] === 0 ? 0.75 : 1
  if (s === 'ajar') return 0.35
  return 0.12
}

// ---------- persistence ----------

export const STORAGE_KEY = 'dernier-croissant:progress:v2'
/** older saves: removed on load, the visitor restarts cleanly */
export const OLD_STORAGE_KEYS = ['dernier-croissant:progress:v1']

const isBit = (v: unknown): v is Bit => v === 0 || v === 1
const isBool = (v: unknown): v is boolean => typeof v === 'boolean'
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
const branchRecord = (v: unknown) => isObj(v) && [1, 2, 3].every((b) => isBool(v[b]))
const oneOf = <T extends string>(v: unknown, list: readonly T[]): v is T => typeof v === 'string' && (list as readonly string[]).includes(v)

function validLetter(v: unknown): boolean {
  if (v === null) return true
  return (
    isObj(v) &&
    typeof v.text === 'string' &&
    v.text.length <= LETTER_MAX &&
    (v.card === null || typeof v.card === 'string') &&
    typeof v.name === 'string' &&
    v.name.length <= NAME_MAX &&
    typeof v.date === 'string'
  )
}

/** Validates saved data. Returns null if anything is damaged or from an older version: the caller restarts cleanly. */
export function parseProgress(raw: string | null): Progress | null {
  if (!raw) return null
  let d: unknown
  try {
    d = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isObj(d) || d.version !== 2) return null
  const v = d.values
  if (!isObj(v) || !TRIALS.every((t) => isBit(v[t]))) return null
  if (!isStrArr(d.visited) || !d.visited.every((r) => (MEMORIES as string[]).includes(r))) return null
  if (!(d.level === null || oneOf(d.level, ['facile', 'moyen', 'difficile'] as const))) return null
  if (!oneOf(d.fading, ['normale', 'lente', 'arretee'] as const)) return null
  if (!oneOf(d.finale, ['none', 'forgotten', 'restored'] as const)) return null
  if (!oneOf(d.language, ['fr', 'en', 'ar'] as const)) return null
  if (!isBool(d.pass) || !isBool(d.lampFound) || !isBool(d.lampPlaced)) return null
  if (!branchRecord(d.recalls)) return null
  if (!validLetter(d.letter)) return null
  if (!isStrArr(d.heard) || !isStrArr(d.refused)) return null
  if (!d.refused.every((r) => (ROOMS as string[]).includes(r))) return null
  if (typeof d.arrivedAt !== 'string') return null
  return d as unknown as Progress
}
