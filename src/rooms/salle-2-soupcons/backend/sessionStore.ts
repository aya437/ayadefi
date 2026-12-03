import { randomUUID } from 'node:crypto'
import type { InspecteurOutput, Verdict } from '../../../core/aiSchema'
import type { Level } from '../../../core/progress'
import {
  INTERROGATION_STEPS,
  MUSEUM_JOURNAL,
  buildForensicSummary,
  buildQuestionForTurn,
  computeTelemetryStats,
  getJournalEventForTurn,
  type JournalEvent,
  type QuizOption,
  type QuizOptionId,
  type TurnNumber,
  type TurnRecord,
  type TurnTelemetry,
} from '../detectiveEngine'
import { evaluateTurnWithAI } from './llmService'

export type SessionStatus = 'active' | 'completed' | 'quit'

export interface InterrogationSession {
  id: string
  level: Level
  turn: TurnNumber
  status: SessionStatus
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
  openingLine: string
  question: string
  journalEventId: string
  suspicion: number
  easyHint: string | null
  quizOptions?: QuizOption[]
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
  easyHint: string | null
  verdict: (Verdict & { verdictLabel: string; forensicSummary: string; totalPastes: number; avgTypingSec: number | null }) | null
  canPass: boolean
}

const SESSION_TTL_MS = 60 * 60 * 1000
const MAX_SESSIONS = 1000

export class SessionStore {
  private readonly sessions = new Map<string, InterrogationSession>()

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

  start(level: Level = 'moyen'): StartSessionResult {
    this.prune()
    const validLevel: Level = ['facile', 'moyen', 'difficile'].includes(level) ? level : 'moyen'
    const id = randomUUID()
    const now = Date.now()
    const session: InterrogationSession = {
      id,
      level: validLevel,
      turn: 1,
      status: 'active',
      history: [],
      createdAt: now,
      updatedAt: now,
    }
    this.sessions.set(id, session)

    const step = INTERROGATION_STEPS[1]
    const baseSuspicion = validLevel === 'difficile' ? 56 : validLevel === 'facile' ? 42 : 50
    return {
      sessionId: id,
      status: 'active',
      level: validLevel,
      turn: 1,
      totalTurns: 6,
      levelNumber: step.levelNumber,
      levelTitle: step.levelTitle,
      topicLabel: step.topicLabel,
      openingLine: 'Inspecteur Turing-46. Asseyez-vous. Je vérifie que vous êtes humain.',
      question: buildQuestionForTurn(1, []),
      journalEventId: step.eventId,
      suspicion: baseSuspicion,
      easyHint: validLevel === 'facile' ? step.easyHint : null,
      quizOptions: step.quizOptions,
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
    if (currentStep.quizOptions && !['A', 'B', 'C'].includes(quizOption ?? '')) {
      return { ok: false, status: 400, error: 'Au tour 3, choisissez l’option A, B ou C avant d’envoyer.' }
    }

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
    }

    const askedQuestion = buildQuestionForTurn(currentTurn, session.history)
    const { output, source } = await evaluateTurnWithAI({
      turn: currentTurn,
      answer,
      quizOption: currentStep.quizOptions ? quizOption : undefined,
      telemetry,
      level: session.level,
      history: session.history,
    })

    const record: TurnRecord = {
      turn: currentTurn,
      levelNumber: currentStep.levelNumber,
      eventId: currentStep.eventId,
      question: askedQuestion,
      answer,
      quizOption: currentStep.quizOptions ? quizOption : undefined,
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
      const forensicSummary = buildForensicSummary(session.history, fallbackVerdict, totalPastes, avgTypingSec)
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
          topicLabel: currentStep.topicLabel,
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
    const nextQuestion = output.question ?? buildQuestionForTurn(nextTurn, session.history)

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
        topicLabel: nextStep.topicLabel,
        source,
        reply: output.reply,
        suspicion: output.suspicion,
        reason: output.reason,
        contradiction: output.contradiction,
        tooPerfect: output.tooPerfect,
        clue: output.clue,
        nextQuestion,
        nextJournalEventId: nextStep.eventId,
        quizOptions: nextStep.quizOptions,
        easyHint: session.level === 'facile' ? nextStep.easyHint : null,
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

  getJournal(turnParam?: number): {
    schemaVersion: number
    journalTitle: string
    journalSubtitle: string
    highlightedEventId: string | null
    events: JournalEvent[]
  } {
    const validTurn =
      typeof turnParam === 'number' && turnParam >= 1 && turnParam <= 6
        ? (turnParam as TurnNumber)
        : null
    const highlighted = validTurn ? getJournalEventForTurn(validTurn) : null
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
