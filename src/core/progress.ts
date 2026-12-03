// Pure unlock logic. The only place that decides which door is open.
// Everything here is derived from a few saved values: never store a door state.

export type TrialId = 'salle-1' | 'salle-2' | 'salle-3'
export type MemoryId = 'passe-1' | 'passe-2' | 'passe-3' | 'futur-1' | 'futur-2' | 'futur-3'
export type RoomId = TrialId | MemoryId
export type Branch = 1 | 2 | 3
export type Bit = 0 | 1
export type Level = 'facile' | 'moyen' | 'difficile'
export type Finale = 'none' | 'forgotten' | 'restored'

export const TRIALS: TrialId[] = ['salle-1', 'salle-2', 'salle-3']
export const ROOMS: RoomId[] = ['salle-1', 'passe-1', 'futur-1', 'salle-2', 'passe-2', 'futur-2', 'salle-3', 'passe-3', 'futur-3']
export const BRANCHES: Branch[] = [1, 2, 3]

export interface Decision {
  caseId: string
  choice: 'corriger' | 'garder-le-doute'
  reason: string
  at: string
}

export interface Progress {
  version: 1
  values: Record<TrialId, Bit>
  /** memory of passe-N collected (listened to the end) */
  collected: Record<Branch, boolean>
  /** futur-N fully visited */
  visitedFuture: Record<Branch, boolean>
  level: Level | null
  finale: Finale
  /** the Veilleur came loose from its stand and is in the visitor's hand */
  objectTaken: boolean
  /** placed on the pedestal of futur-3 after the Grand Oubli */
  objectPlaced: boolean
  /** recall answers given in the finale, one per branch */
  recalls: Record<Branch, boolean>
  /** the visitor's sentence for the last wall (max 140 chars, local only) */
  wish: string
  /** memory shards earned in room 1, spent on hints */
  shards: number
  /** room 3 decision register */
  register: Decision[]
  /** ids of the "Quelque chose cloche" clues marked by the visitor */
  bugs: string[]
  /** ids of every voice line already heard (for the notebook and one-time triggers) */
  heard: string[]
  /** rooms the refus scene already played for (first time is long) */
  refused: RoomId[]
  /** when the visitor first arrived (engraved on the visitor plaque) */
  arrivedAt: string
  /** counts visits, the pastry croissant loses one bite per visit */
  visits: number
  /** personal route suggested from room 1 answers */
  route: RoomId[]
}

export function initialProgress(now = new Date()): Progress {
  return {
    version: 1,
    values: { 'salle-1': 0, 'salle-2': 0, 'salle-3': 0 },
    collected: { 1: false, 2: false, 3: false },
    visitedFuture: { 1: false, 2: false, 3: false },
    level: null,
    finale: 'none',
    objectTaken: false,
    objectPlaced: false,
    recalls: { 1: false, 2: false, 3: false },
    wish: '',
    shards: 0,
    register: [],
    bugs: [],
    heard: [],
    refused: [],
    arrivedAt: now.toISOString(),
    visits: 1,
    route: [],
  }
}

export const branchOf = (id: RoomId): Branch => Number(id.slice(-1)) as Branch
export const trialOf = (b: Branch): TrialId => `salle-${b}` as TrialId
export const passeOf = (b: Branch): MemoryId => `passe-${b}` as MemoryId
export const futurOf = (b: Branch): MemoryId => `futur-${b}` as MemoryId
export const kindOf = (id: RoomId): 'trial' | 'passe' | 'futur' =>
  id.startsWith('salle') ? 'trial' : id.startsWith('passe') ? 'passe' : 'futur'

/** Complete a trial: the only way a value goes from 0 to 1. Idempotent. */
export function completeTrial(p: Progress, id: TrialId): Progress {
  if (p.values[id] === 1) return p
  return { ...p, values: { ...p.values, [id]: 1 } }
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
  /** futur-N when the trial is done but passe-N not collected: light under the door */
  | 'ajar'
  /** during the Grand Oubli: grey empty shell */
  | 'shell'

export interface DoorOptions {
  jury?: boolean
}

export function doorState(p: Progress, id: RoomId, opts: DoorOptions = {}): DoorState {
  if (p.finale === 'forgotten') return id === 'futur-3' ? 'open' : 'shell'
  if (opts.jury) return 'open'
  const b = branchOf(id)
  switch (kindOf(id)) {
    case 'trial':
      if (id === 'salle-3') return p.values['salle-1'] === 1 && p.values['salle-2'] === 1 ? 'open' : 'locked'
      return 'open'
    case 'passe':
      return p.values[trialOf(b)] === 1 ? 'open' : 'locked'
    case 'futur':
      if (p.values[trialOf(b)] !== 1) return 'locked'
      return p.collected[b] ? 'open' : 'ajar'
  }
}

export const canEnter = (p: Progress, id: RoomId, opts: DoorOptions = {}) => {
  const s = doorState(p, id, opts)
  return s === 'open' || s === 'shell'
}

/** Opening futur-3 for the first time starts the Grand Oubli. */
export function shouldStartGrandOubli(p: Progress, id: RoomId, opts: DoorOptions = {}): boolean {
  return id === 'futur-3' && p.finale === 'none' && !opts.jury && doorState(p, id) === 'open'
}

export function startGrandOubli(p: Progress): Progress {
  if (p.finale !== 'none') return p
  return { ...p, finale: 'forgotten', objectTaken: true }
}

/** The finale starts when the object is placed in futur-3 during the forgotten state. */
export function placeObject(p: Progress): Progress {
  if (p.finale !== 'forgotten' || !p.objectTaken) return p
  return { ...p, objectPlaced: true }
}

export function answerRecall(p: Progress, b: Branch): Progress {
  if (!p.objectPlaced) return p
  const recalls = { ...p.recalls, [b]: true }
  const done = recalls[1] && recalls[2] && recalls[3]
  return { ...p, recalls, finale: done ? 'restored' : p.finale }
}

/** 0 to 1: drives the moon. Full only at the finale. */
export function moonPhase(p: Progress): number {
  if (p.finale === 'restored') return 1
  if (p.finale === 'forgotten') {
    const r = (Number(p.recalls[1]) + Number(p.recalls[2]) + Number(p.recalls[3])) / 3
    return r * 0.85
  }
  const v = displayedValues(p)
  return 0.08 + 0.25 * (v['salle-1'] + v['salle-2'] + v['salle-3'])
}

/** 0 = forgotten (grey, dust, cracks), 1 = alive. Feeds the 3D memory uniform of a room. */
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

export const STORAGE_KEY = 'dernier-croissant:progress:v1'

const isBit = (v: unknown): v is Bit => v === 0 || v === 1
const isBool = (v: unknown): v is boolean => typeof v === 'boolean'
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isStrArr = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string')
const branchRecord = (v: unknown) => isObj(v) && [1, 2, 3].every((b) => isBool(v[b]))

/** Validates saved data. Returns null if anything is damaged: the caller restarts cleanly. */
export function parseProgress(raw: string | null): Progress | null {
  if (!raw) return null
  let d: unknown
  try {
    d = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isObj(d) || d.version !== 1) return null
  const v = d.values
  if (!isObj(v) || !TRIALS.every((t) => isBit(v[t]))) return null
  if (!branchRecord(d.collected) || !branchRecord(d.visitedFuture) || !branchRecord(d.recalls)) return null
  if (!(d.level === null || d.level === 'facile' || d.level === 'moyen' || d.level === 'difficile')) return null
  if (!(d.finale === 'none' || d.finale === 'forgotten' || d.finale === 'restored')) return null
  if (!isBool(d.objectTaken) || !isBool(d.objectPlaced)) return null
  if (typeof d.wish !== 'string' || d.wish.length > 140) return null
  if (typeof d.shards !== 'number' || !Number.isFinite(d.shards) || d.shards < 0) return null
  if (!Array.isArray(d.register)) return null
  const regOk = d.register.every(
    (r) =>
      isObj(r) &&
      typeof r.caseId === 'string' &&
      (r.choice === 'corriger' || r.choice === 'garder-le-doute') &&
      typeof r.reason === 'string' &&
      typeof r.at === 'string',
  )
  if (!regOk) return null
  if (!isStrArr(d.bugs) || !isStrArr(d.heard) || !isStrArr(d.refused) || !isStrArr(d.route)) return null
  if (typeof d.arrivedAt !== 'string' || typeof d.visits !== 'number') return null
  if (!(d.refused as string[]).every((r) => (ROOMS as string[]).includes(r))) return null
  if (!(d.route as string[]).every((r) => (ROOMS as string[]).includes(r))) return null
  return d as unknown as Progress
}
