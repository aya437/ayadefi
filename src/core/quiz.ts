import type { Level } from './progress'

export interface QuizQuestion {
  q: string
  choices: string[]
  /** index of the right choice in `choices` */
  answer: number
  /** shown after answering */
  explain?: string
}

export type RoomQuiz = Record<Level, QuizQuestion[]>

export interface QuizRule {
  count: number
  /** mistakes allowed before the quiz fails; Infinity = free retries */
  mistakes: number
  /** retry the same question until right */
  retryQuestion: boolean
  /** seconds per question, only if the timer setting is on */
  timer: number | null
}

export const QUIZ_RULES: Record<Level, QuizRule> = {
  facile: { count: 3, mistakes: Infinity, retryQuestion: true, timer: null },
  moyen: { count: 4, mistakes: 1, retryQuestion: false, timer: null },
  difficile: { count: 5, mistakes: 0, retryQuestion: false, timer: 25 },
}

/** Small seeded random (mulberry32), shared by quiz order and the room 3 simulation. */
export function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Picks the questions of a level in a new order, with choices shuffled too. */
export function prepareQuiz(quiz: RoomQuiz, level: Level, seed: number): QuizQuestion[] {
  const rand = seeded(seed)
  const pool = quiz[level].length >= QUIZ_RULES[level].count ? quiz[level] : [...quiz[level], ...quiz.moyen, ...quiz.facile]
  return shuffle(pool, rand)
    .slice(0, QUIZ_RULES[level].count)
    .map((q) => {
      const order = shuffle(
        q.choices.map((_, i) => i),
        rand,
      )
      return { ...q, choices: order.map((i) => q.choices[i]), answer: order.indexOf(q.answer) }
    })
}

export interface QuizState {
  index: number
  mistakes: number
  status: 'playing' | 'passed' | 'failed'
  lastCorrect: boolean | null
}

export const startQuiz = (): QuizState => ({ index: 0, mistakes: 0, status: 'playing', lastCorrect: null })

/** Pure step of the quiz. `choice` = -1 means the timer ran out. */
export function answerQuiz(s: QuizState, qs: QuizQuestion[], level: Level, choice: number): QuizState {
  if (s.status !== 'playing') return s
  const rule = QUIZ_RULES[level]
  const ok = qs[s.index].answer === choice
  const mistakes = s.mistakes + (ok ? 0 : 1)
  if (!ok && rule.retryQuestion) return { ...s, mistakes, lastCorrect: false }
  if (mistakes > rule.mistakes) return { ...s, mistakes, status: 'failed', lastCorrect: ok }
  const index = s.index + 1
  return { index, mistakes, lastCorrect: ok, status: index >= qs.length ? 'passed' : 'playing' }
}

/** Throws a readable error if a team quiz file is not valid. Used by tests and /dev. */
export function validateQuiz(quiz: RoomQuiz): string[] {
  const errors: string[] = []
  for (const level of Object.keys(QUIZ_RULES) as Level[]) {
    const list = quiz[level]
    if (!Array.isArray(list) || list.length < QUIZ_RULES[level].count)
      errors.push(`${level}: au moins ${QUIZ_RULES[level].count} questions`)
    list?.forEach((q, i) => {
      if (!q.q?.trim()) errors.push(`${level}[${i}]: question vide`)
      if (!Array.isArray(q.choices) || q.choices.length < 2) errors.push(`${level}[${i}]: au moins 2 choix`)
      if (!(q.answer >= 0 && q.answer < q.choices.length)) errors.push(`${level}[${i}]: answer hors des choix`)
    })
  }
  return errors
}
