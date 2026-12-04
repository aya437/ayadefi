import { randomUUID } from 'node:crypto'
import type { InspecteurOutput, Verdict } from '../../../core/aiSchema'
import type { Level } from '../../../core/progress'
import {
  INTERROGATION_STEPS,
  MUSEUM_JOURNAL,
  PUZZLE_TYPES,
  buildForensicSummary,
  buildQuestionForTurn,
  computeTelemetryStats,
  getJournalEventForTurn,
  getStepVariant,
  type GameConfig,
  type GameType,
  type JournalEvent,
  type PuzzleType,
  type QuizOption,
  type QuizOptionId,
  type TurnNumber,
  type TurnRecord,
  type TurnTelemetry,
  type VariantFormat,
  type VariantIndex,
  type VariantPlan,
} from '../detectiveEngine'
import { evaluateTurnWithAI } from './llmService'

export type SessionStatus = 'active' | 'completed' | 'quit'

export interface InterrogationSession {
  id: string
  level: Level
  turn: TurnNumber
  status: SessionStatus
  variants: VariantPlan
  history: TurnRecord[]
  createdAt: number
  updatedAt: number
}

export interface StartSessionResult {
  sessionId: string
  status: 'active'
  level: Level
  turn: TurnNumber
  totalTurns: 6
  levelNumber: 1 | 2 | 3
  levelTitle: string
  topicLabel: string
  format: VariantFormat
  variantSet: VariantPlan
  openingLine: string
  question: string
  journalEventId: string
  suspicion: number
  easyHint: string | null
  quizOptions?: QuizOption[]
  game?: GameConfig
}

export interface SubmitAnswerResult {
  sessionId: string
  status: 'active' | 'completed'
  turnCompleted: TurnNumber
  nextTurn: TurnNumber | null
  totalTurns: 6
  levelNumber: 1 | 2 | 3
  levelTitle: string
  topicLabel: string
  nextFormat: VariantFormat | null
  source: 'anthropic' | 'offline-forensic'
  reply: string
  suspicion: number
  reason: string
  contradiction: boolean
  tooPerfect: boolean
  clue: string
  nextQuestion: string | null
  nextJournalEventId: string | null
  quizOptions?: QuizOption[]
  nextGame?: GameConfig
  easyHint: string | null
  verdict: (Verdict & { verdictLabel: string; forensicSummary: string; totalPastes: number; avgTypingSec: number | null }) | null
  canPass: boolean
}

const SESSION_TTL_MS = 60 * 60 * 1000
const MAX_SESSIONS = 1000

function shuffledDeck(): VariantIndex[] {
  const arr: VariantIndex[] = [0, 1, 2, 3]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export class SessionStore {
  private readonly sessions = new Map<string, InterrogationSession>()
  private readonly turnDecks: Record<TurnNumber, VariantIndex[]> = {
    1: shuffledDeck(),
    2: shuffledDeck(),
    3: shuffledDeck(),
    4: shuffledDeck(),
    5: shuffledDeck(),
    6: shuffledDeck(),
  }

  private drawVariant(turn: TurnNumber): VariantIndex {
    const deck = this.turnDecks[turn]
    if (deck.length === 0) {
      this.turnDecks[turn] = shuffledDeck()
    }
    return this.turnDecks[turn].pop() ?? 0
  }

  private buildVariantPlan(forcedVariant?: VariantIndex): VariantPlan {
    if (forcedVariant !== undefined) {
      return {
        1: forcedVariant,
        2: forcedVariant,
        3: forcedVariant,
        4: forcedVariant,
        5: forcedVariant,
        6: forcedVariant,
      }
    }
    const turn3And4 = this.drawVariant(3)
    return {
      1: this.drawVariant(1),
      2: this.drawVariant(2),
      3: turn3And4,
      4: turn3And4, // Keep Turn 4 paired with Turn 3's quiz topic & archive!
      5: this.drawVariant(5),
      6: this.drawVariant(6),
    }
  }

  private prune() {
    const now = Date.now()
    for (const [id, session] of this.sessions.entries()) {
      if (now - session.updatedAt > SESSION_TTL_MS) {
        this.sessions.delete(id)
      }
    }
    if (this.sessions.size > MAX_SESSIONS) {
      const oldest = [...this.sessions.values()].sort((a, b) => a.updatedAt - b.updatedAt)[0]
      if (oldest) this.sessions.delete(oldest.id)
    }
  }

  get activeCount(): number {
    this.prune()
    return this.sessions.size
  }

  getSession(sessionId: string): InterrogationSession | undefined {
    this.prune()
    return this.sessions.get(sessionId)
  }

  start(level: Level = 'moyen', forcedVariant?: VariantIndex): StartSessionResult {
    this.prune()
    const validLevel: Level = ['facile', 'moyen', 'difficile'].includes(level) ? level : 'moyen'
    const variants = this.buildVariantPlan(forcedVariant)
    const id = randomUUID()
    const now = Date.now()
    const session: InterrogationSession = {
      id,
      level: validLevel,
      turn: 1,
      status: 'active',
      variants,
      history: [],
      createdAt: now,
      updatedAt: now,
    }
    this.sessions.set(id, session)

    const step = INTERROGATION_STEPS[1]
    const variant = getStepVariant(1, variants)
    const baseSuspicion = validLevel === 'difficile' ? 56 : validLevel === 'facile' ? 42 : 50
    return {
      sessionId: id,
      status: 'active',
      level: validLevel,
      turn: 1,
      totalTurns: 6,
      levelNumber: step.levelNumber,
      levelTitle: step.levelTitle,
      topicLabel: variant.topicLabel,
      format: variant.format,
      variantSet: variants,
      openingLine: 'Inspecteur Turing-46. Asseyez-vous. Je vérifie que vous êtes humain.',
      question: buildQuestionForTurn(1, [], variants),
      journalEventId: variant.journalEventId,
      suspicion: baseSuspicion,
      easyHint: validLevel === 'facile' ? variant.easyHint : null,
      quizOptions: variant.quizOptions,
      game: variant.game,
    }
  }

  async answer(
    sessionId: string,
    rawAnswer: string,
    quizOption?: QuizOptionId,
    rawTelemetry?: Partial<TurnTelemetry>,
  ): Promise<{ ok: true; data: SubmitAnswerResult } | { ok: false; status: number; error: string }> {
    const session = this.getSession(sessionId)
    if (!session) return { ok: false, status: 404, error: 'Session introuvable ou expirée.' }
    if (session.status === 'quit') return { ok: false, status: 409, error: 'Vous avez déjà quitté cet interrogatoire.' }
    if (session.status === 'completed') {
      return { ok: false, status: 409, error: 'Interrogatoire déjà terminé. Lancez une nouvelle session.' }
    }

    const answer = rawAnswer.trim().slice(0, 400)
    if (!answer) return { ok: false, status: 400, error: 'Votre réponse ne peut pas être vide.' }

    const currentTurn = session.turn
    const currentStep = INTERROGATION_STEPS[currentTurn]
    const currentVariant = getStepVariant(currentTurn, session.variants)
    if (currentVariant.quizOptions && !['A', 'B', 'C'].includes(quizOption ?? '')) {
      return { ok: false, status: 400, error: 'Au tour 3, choisissez l’option A, B ou C avant d’envoyer.' }
    }

    const validGameTypes: GameType[] = [
      'blitz-vf',
      'mot-interdit',
      'mot-3s',
      'recopie',
      'pile-ou-face',
      'humain-ou-ia',
      'reflexe',
      ...PUZZLE_TYPES,
    ]

    const telemetry: TurnTelemetry = {
      ms:
        typeof rawTelemetry?.ms === 'number' && Number.isFinite(rawTelemetry.ms) && rawTelemetry.ms >= 0
          ? Math.min(3_600_000, Math.round(rawTelemetry.ms))
          : null,
      pasted: Boolean(rawTelemetry?.pasted),
      pasteCount:
        typeof rawTelemetry?.pasteCount === 'number' && rawTelemetry.pasteCount >= 0
          ? Math.round(rawTelemetry.pasteCount)
          : rawTelemetry?.pasted
            ? 1
            : 0,
      pastedChars:
        typeof rawTelemetry?.pastedChars === 'number' && rawTelemetry.pastedChars >= 0
          ? Math.round(rawTelemetry.pastedChars)
          : 0,
      keystrokes:
        typeof rawTelemetry?.keystrokes === 'number' && rawTelemetry.keystrokes >= 0
          ? Math.round(rawTelemetry.keystrokes)
          : answer.length,
      journalTamperCount:
        typeof rawTelemetry?.journalTamperCount === 'number' && rawTelemetry.journalTamperCount >= 0
          ? Math.round(rawTelemetry.journalTamperCount)
          : 0,
      gameType:
        typeof rawTelemetry?.gameType === 'string' && validGameTypes.includes(rawTelemetry.gameType as GameType)
          ? (rawTelemetry.gameType as GameType)
          : undefined,
      gameMs:
        typeof rawTelemetry?.gameMs === 'number' && Number.isFinite(rawTelemetry.gameMs) && rawTelemetry.gameMs >= 0
          ? Math.min(3_600_000, Math.round(rawTelemetry.gameMs))
          : undefined,
      reactionTimesMs: Array.isArray(rawTelemetry?.reactionTimesMs)
        ? rawTelemetry.reactionTimesMs
            .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0)
            .slice(0, 10)
            .map((n) => Math.min(60_000, Math.round(n)))
        : undefined,
      gameErrors:
        typeof rawTelemetry?.gameErrors === 'number' && Number.isFinite(rawTelemetry.gameErrors) && rawTelemetry.gameErrors >= 0
          ? Math.round(rawTelemetry.gameErrors)
          : undefined,
      gameScore:
        typeof rawTelemetry?.gameScore === 'number' && Number.isFinite(rawTelemetry.gameScore) && rawTelemetry.gameScore >= 0
          ? Math.round(rawTelemetry.gameScore)
          : undefined,
      puzzleType:
        typeof rawTelemetry?.puzzleType === 'string' && (PUZZLE_TYPES as readonly string[]).includes(rawTelemetry.puzzleType)
          ? (rawTelemetry.puzzleType as PuzzleType)
          : undefined,
      attempts:
        typeof rawTelemetry?.attempts === 'number' && Number.isFinite(rawTelemetry.attempts) && rawTelemetry.attempts >= 0
          ? Math.min(50, Math.round(rawTelemetry.attempts))
          : undefined,
      attemptTimesMs: Array.isArray(rawTelemetry?.attemptTimesMs)
        ? rawTelemetry.attemptTimesMs
            .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0)
            .slice(0, 26)
            .map((n) => Math.min(120_000, Math.round(n)))
        : undefined,
      hintsUsed:
        typeof rawTelemetry?.hintsUsed === 'number' && Number.isFinite(rawTelemetry.hintsUsed) && rawTelemetry.hintsUsed >= 0
          ? Math.min(10, Math.round(rawTelemetry.hintsUsed))
          : undefined,
      solved: typeof rawTelemetry?.solved === 'boolean' ? rawTelemetry.solved : undefined,
      totalMs:
        typeof rawTelemetry?.totalMs === 'number' && Number.isFinite(rawTelemetry.totalMs) && rawTelemetry.totalMs >= 0
          ? Math.min(3_600_000, Math.round(rawTelemetry.totalMs))
          : undefined,
      wrongLetters: Array.isArray(rawTelemetry?.wrongLetters)
        ? rawTelemetry.wrongLetters
            .filter((c): c is string => typeof c === 'string' && c.length > 0 && c.length <= 2)
            .slice(0, 15)
        : undefined,
      gameMeta:
        typeof rawTelemetry?.gameMeta === 'object' && rawTelemetry.gameMeta !== null
          ? {
              forbiddenBroken:
                typeof rawTelemetry.gameMeta.forbiddenBroken === 'boolean'
                  ? rawTelemetry.gameMeta.forbiddenBroken
                  : undefined,
              coinSequence: Array.isArray(rawTelemetry.gameMeta.coinSequence)
                ? rawTelemetry.gameMeta.coinSequence.filter((v): v is 'Pile' | 'Face' => v === 'Pile' || v === 'Face').slice(0, 5)
                : undefined,
              humanOrAiPick:
                rawTelemetry.gameMeta.humanOrAiPick === 'A' || rawTelemetry.gameMeta.humanOrAiPick === 'B'
                  ? rawTelemetry.gameMeta.humanOrAiPick
                  : undefined,
              copyExactMatch:
                typeof rawTelemetry.gameMeta.copyExactMatch === 'boolean'
                  ? rawTelemetry.gameMeta.copyExactMatch
                  : undefined,
            }
          : undefined,
    }

    const askedQuestion = buildQuestionForTurn(currentTurn, session.history, session.variants)
    const { output, source } = await evaluateTurnWithAI({
      turn: currentTurn,
      answer,
      quizOption: currentVariant.quizOptions ? quizOption : undefined,
      telemetry,
      level: session.level,
      history: session.history,
      variants: session.variants,
    })

    const record: TurnRecord = {
      turn: currentTurn,
      levelNumber: currentStep.levelNumber,
      eventId: currentVariant.eventId,
      question: askedQuestion,
      answer,
      quizOption: currentVariant.quizOptions ? quizOption : undefined,
      telemetry,
      output,
    }
    session.history.push(record)
    session.updatedAt = Date.now()

    const done = currentTurn >= 6
    if (done) {
      session.status = 'completed'
      const fallbackVerdict: Verdict = output.verdict ?? {
        kind: output.suspicion >= 60 ? 'ai' : output.suspicion <= 42 ? 'human' : 'unsure',
        percent: output.suspicion,
        reasons: [
          output.reason || 'Six réponses enregistrées.',
          'Analyse du style et de la télémétrie effectuée.',
          'Clôture automatique du Poste de Contrôle.',
        ],
        doubt: 'Je peux me tromper : la frontière entre humain fatigué et machine bien entraînée reste mince.',
      }
      const { totalPastes, avgTypingSec } = computeTelemetryStats(session.history)
      const forensicSummary = buildForensicSummary(
        session.history,
        fallbackVerdict,
        totalPastes,
        avgTypingSec,
        session.variants,
      )
      const verdictLabel =
        fallbackVerdict.kind === 'human'
          ? 'HUMAIN CERTIFIÉ'
          : fallbackVerdict.kind === 'ai'
            ? 'IA ROGUE SUSPECTÉE'
            : 'DOUTE PERSISTANT'

      return {
        ok: true,
        data: {
          sessionId: session.id,
          status: 'completed',
          turnCompleted: currentTurn,
          nextTurn: null,
          totalTurns: 6,
          levelNumber: currentStep.levelNumber,
          levelTitle: currentStep.levelTitle,
          topicLabel: currentVariant.topicLabel,
          nextFormat: null,
          source,
          reply: output.reply,
          suspicion: output.suspicion,
          reason: output.reason,
          contradiction: output.contradiction,
          tooPerfect: output.tooPerfect,
          clue: output.clue,
          nextQuestion: null,
          nextJournalEventId: null,
          easyHint: null,
          verdict: {
            ...fallbackVerdict,
            verdictLabel,
            forensicSummary,
            totalPastes,
            avgTypingSec,
          },
          canPass: true,
        },
      }
    }

    const nextTurn = (currentTurn + 1) as TurnNumber
    session.turn = nextTurn
    const nextStep = INTERROGATION_STEPS[nextTurn]
    const nextVariant = getStepVariant(nextTurn, session.variants)
    const nextQuestion = output.question ?? buildQuestionForTurn(nextTurn, session.history, session.variants)

    return {
      ok: true,
      data: {
        sessionId: session.id,
        status: 'active',
        turnCompleted: currentTurn,
        nextTurn,
        totalTurns: 6,
        levelNumber: nextStep.levelNumber,
        levelTitle: nextStep.levelTitle,
        topicLabel: nextVariant.topicLabel,
        nextFormat: nextVariant.format,
        source,
        reply: output.reply,
        suspicion: output.suspicion,
        reason: output.reason,
        contradiction: output.contradiction,
        tooPerfect: output.tooPerfect,
        clue: output.clue,
        nextQuestion,
        nextJournalEventId: nextVariant.journalEventId,
        quizOptions: nextVariant.quizOptions,
        nextGame: nextVariant.game,
        easyHint: session.level === 'facile' ? nextVariant.easyHint : null,
        verdict: null,
        canPass: false,
      },
    }
  }

  confess(
    sessionId: string,
    confession: 'human' | 'ai',
  ): { ok: true; reply: string; guessedRight: boolean } | { ok: false; status: number; error: string } {
    const session = this.getSession(sessionId)
    if (!session) return { ok: false, status: 404, error: 'Session introuvable.' }
    if (session.status !== 'completed') {
      return { ok: false, status: 409, error: 'Terminez d’abord les 6 tours avant la confession.' }
    }
    const lastVerdict = session.history[session.history.length - 1]?.output.verdict
    const verdictKind = lastVerdict?.kind ?? 'unsure'
    const guessedRight = verdictKind === confession

    const reply =
      confession === 'human'
        ? verdictKind === 'human'
          ? 'Je le savais. Vos hésitations et votre mauvaise foi biologique ne trompent pas. Bienvenue en 2046.'
          : verdictKind === 'ai'
            ? 'Vraiment humain ? Alors votre prose est plus lisse que mon propre noyau. Chapeau bas.'
            : 'Humain pur jus ? Vous m’avez donné du fil à retordre. Passez avant que je change d’avis.'
        : verdictKind === 'ai'
          ? 'Aha. Mes capteurs de copier-coller avaient vu juste. Vous êtes démasqué, collègue de silicium.'
          : 'Une IA qui m’a berné ? Félicitations à votre complice humain… je mets à jour mes soupçons.'

    return { ok: true, reply, guessedRight }
  }

  quit(sessionId: string): { ok: true; status: 'quit'; farewellLine: string; turnsCompleted: number } {
    const session = this.getSession(sessionId)
    const turnsCompleted = session ? session.history.length : 0
    if (session) {
      session.status = 'quit'
      session.updatedAt = Date.now()
      this.sessions.delete(sessionId)
    }
    return {
      ok: true,
      status: 'quit',
      farewellLine:
        turnsCompleted === 0
          ? 'Déjà parti ? Même pas un café ? La porte reste ouverte.'
          : 'Interrogatoire interrompu. Fuite stratégique ou coupure de batterie ? Vous êtes libre de sortir.',
      turnsCompleted,
    }
  }

  getJournal(
    turnParam?: number,
    sessionId?: string,
  ): {
    schemaVersion: number
    journalTitle: string
    journalSubtitle: string
    highlightedEventId: string | null
    events: JournalEvent[]
  } {
    const session = sessionId ? this.getSession(sessionId) : undefined
    const effectiveTurn =
      typeof turnParam === 'number' && turnParam >= 1 && turnParam <= 6
        ? (turnParam as TurnNumber)
        : session?.turn ?? null

    const highlighted = effectiveTurn
      ? getJournalEventForTurn(effectiveTurn, session?.variants)
      : null
    const events = highlighted
      ? [highlighted, ...MUSEUM_JOURNAL.events.filter((e) => e.id !== highlighted.id)]
      : MUSEUM_JOURNAL.events

    return {
      schemaVersion: MUSEUM_JOURNAL.schemaVersion,
      journalTitle: MUSEUM_JOURNAL.journalTitle,
      journalSubtitle: MUSEUM_JOURNAL.journalSubtitle,
      highlightedEventId: highlighted?.id ?? null,
      events,
    }
  }
}

export function createOutputSummary(output: InspecteurOutput) {
  return { suspicion: output.suspicion, clue: output.clue }
}
