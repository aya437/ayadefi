// Shared by the browser and api/ai.ts: the fixed structure of every AI answer, and its validation.

export type AITask = 'croupier' | 'inspecteur'

/** Le Salon de la Roulette: the croupier comments on each spin and, on lower levels, rephrases the clue. */
export interface CroupierInput {
  level: 'facile' | 'moyen' | 'difficile'
  /** how many spins so far (0..999) */
  spin: number
  /** 0 = no help yet, 3 = the clearest the room allows */
  hintStage: 0 | 1 | 2 | 3
  /** what the visitor bet on, in words ('rouge', '17', 'pair'), or null */
  lastBet: string | null
  /** what the wheel gave, in words ('17 rouge'), or null before the first spin */
  outcome: string | null
  /** the visitor already did the hidden action */
  actionDone: boolean
  /** optional: the clue the room shows now, for the croupier to rephrase. Never send the action itself. */
  clue?: string
}
export interface CroupierOutput {
  /** one short remark, in character */
  remark: string
  /** a rephrased clue, or null. Always null on the hard level. Never names the action. */
  hint: string | null
}

export interface InspecteurAnswer {
  question: string
  answer: string
  /** typing time in ms, measured on the device (weak clue, can be off) */
  ms: number | null
  pasted: boolean | null
}
export interface InspecteurInput {
  answers: InspecteurAnswer[]
  /** number of answers before the automatic verdict (5 to 8) */
  limit: number
}
export interface Verdict {
  kind: 'human' | 'ai' | 'unsure'
  /** probability of being an AI, 0..100 */
  percent: number
  reasons: [string, string, string]
  doubt: string
}
export interface InspecteurOutput {
  reply: string
  question: string | null
  suspicion: number
  reason: string
  contradiction: boolean
  tooPerfect: boolean
  clue: string
  verdict: Verdict | null
}

export const LIMITS = {
  answerChars: 400,
  answers: 8,
  replyChars: 320,
  clueChars: 200,
}

const str = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const num = (v: unknown, a: number, b: number) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b

export function validCroupierInput(v: unknown): v is CroupierInput {
  const d = v as CroupierInput
  const short = (x: unknown) => x === null || (typeof x === 'string' && x.length <= 40)
  return (
    !!d &&
    ['facile', 'moyen', 'difficile'].includes(d.level) &&
    num(d.spin, 0, 999) &&
    [0, 1, 2, 3].includes(d.hintStage) &&
    short(d.lastBet) &&
    short(d.outcome) &&
    typeof d.actionDone === 'boolean' &&
    (d.clue === undefined || (typeof d.clue === 'string' && d.clue.length <= LIMITS.clueChars))
  )
}

export function validCroupierOutput(v: unknown): v is CroupierOutput {
  const d = v as CroupierOutput
  return !!d && str(d.remark, 200) && (d.hint === null || str(d.hint, LIMITS.clueChars))
}

/** Server and client rule: the hard level never gets a hint. */
export function enforceCroupierRules(input: CroupierInput, out: CroupierOutput): CroupierOutput {
  return input.level === 'difficile' || input.hintStage === 0 ? { ...out, hint: null } : out
}

export function validInspecteurInput(v: unknown): v is InspecteurInput {
  const d = v as InspecteurInput
  return (
    !!d &&
    num(d.limit, 5, 8) &&
    Array.isArray(d.answers) &&
    d.answers.length <= LIMITS.answers &&
    d.answers.every(
      (a) =>
        typeof a.question === 'string' &&
        a.question.length <= 300 &&
        typeof a.answer === 'string' &&
        a.answer.length <= LIMITS.answerChars &&
        (a.ms === null || num(a.ms, 0, 3_600_000)) &&
        (a.pasted === null || typeof a.pasted === 'boolean'),
    )
  )
}

export function validInspecteurOutput(v: unknown): v is InspecteurOutput {
  const d = v as InspecteurOutput
  if (!d || !str(d.reply, LIMITS.replyChars) || !num(d.suspicion, 0, 100) || !str(d.reason, 240)) return false
  if (!(d.question === null || str(d.question, 240))) return false
  if (typeof d.contradiction !== 'boolean' || typeof d.tooPerfect !== 'boolean' || typeof d.clue !== 'string') return false
  if (d.verdict === null) return true
  const v2 = d.verdict
  return (
    ['human', 'ai', 'unsure'].includes(v2.kind) &&
    num(v2.percent, 0, 100) &&
    Array.isArray(v2.reasons) &&
    v2.reasons.length === 3 &&
    v2.reasons.every((r) => str(r, 240)) &&
    str(v2.doubt, 240)
  )
}
