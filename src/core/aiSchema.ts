// Shared by the browser and api/ai.ts: the fixed structure of every AI answer, and its validation.

export type AITask = 'croupier' | 'inspecteur'

export interface CroupierInput {
  cardId: string
  /** decided by the game from our content, never by the AI */
  truthful: boolean
  /** previous bets, to adapt the tone */
  history: { cardId: string; certainty: number; correct: boolean }[]
}
export interface CroupierOutput {
  story: string
  explain: string
  /** one short dealer remark adapted to the visitor */
  remark: string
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
  storyChars: 360,
  cardId: 40,
}

const str = (v: unknown, max: number) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const num = (v: unknown, a: number, b: number) => typeof v === 'number' && Number.isFinite(v) && v >= a && v <= b

export function validCroupierInput(v: unknown): v is CroupierInput {
  const d = v as CroupierInput
  return (
    !!d &&
    str(d.cardId, LIMITS.cardId) &&
    typeof d.truthful === 'boolean' &&
    Array.isArray(d.history) &&
    d.history.length <= 10 &&
    d.history.every((h) => str(h.cardId, LIMITS.cardId) && num(h.certainty, 0, 3) && typeof h.correct === 'boolean')
  )
}

export function validCroupierOutput(v: unknown): v is CroupierOutput {
  const d = v as CroupierOutput
  return !!d && str(d.story, LIMITS.storyChars) && str(d.explain, LIMITS.storyChars) && str(d.remark, 200)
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
