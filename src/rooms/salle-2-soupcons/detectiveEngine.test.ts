import { describe, expect, it } from 'vitest'
import { validInspecteurInput, validInspecteurOutput } from '../../core/aiSchema'
import {
  INTERROGATION_STEPS,
  MUSEUM_JOURNAL,
  PUZZLE_TYPES,
  buildApiPayload,
  buildForensicSummary,
  buildQuestionForTurn,
  computeTelemetryStats,
  evaluateLocally,
  getStepVariant,
  isPuzzleVariant,
  matchesAcceptedAnswer,
  type TurnNumber,
  type TurnRecord,
  type VariantIndex,
  type VariantPlan,
} from './detectiveEngine'

const humanTelemetry = { ms: 7200, pasted: false, pasteCount: 0, pastedChars: 0, keystrokes: 42 }
const pastedAiTelemetry = { ms: 900, pasted: true, pasteCount: 1, pastedChars: 240, keystrokes: 1 }

describe('salle-2 detectiveEngine & Museum Journal', () => {
  it('loads expandable journal events covering core interrogation topics and concept brief rooms', () => {
    const ids = MUSEUM_JOURNAL.events.map((e) => e.id)
    expect(ids).toEqual(expect.arrayContaining(['gen-ai', 'corona', 'transport', 'climat', 'hasards', 'nuit-info']))
    for (const ev of MUSEUM_JOURNAL.events) {
      expect(ev.title.length).toBeGreaterThan(3)
      expect(ev.summary.length).toBeGreaterThan(20)
    }
  })

  it('provides 4 distinct funny variants per turn with valid schema lengths and all 6 journal events', () => {
    const validEventIds = new Set(MUSEUM_JOURNAL.events.map((e) => e.id))
    const usedEventIds = new Set<string>()
    const turn3CorrectLetters = new Set<string>()

    const sampleTurn3History: TurnRecord[] = [
      {
        turn: 3,
        levelNumber: 2,
        eventId: 'corona',
        question: 'Q3',
        answer: 'Option C car les casques sont faux',
        quizOption: 'C',
        telemetry: humanTelemetry,
        output: {
          reply: 'ok',
          question: null,
          suspicion: 40,
          reason: 'ok',
          contradiction: false,
          tooPerfect: false,
          clue: 'ok',
          verdict: null,
        },
      },
      {
        turn: 4,
        levelNumber: 2,
        eventId: 'corona',
        question: 'Q4',
        answer: 'bas de pyjama pendant les visios',
        telemetry: humanTelemetry,
        output: {
          reply: 'ok',
          question: null,
          suspicion: 35,
          reason: 'ok',
          contradiction: false,
          tooPerfect: false,
          clue: 'ok',
          verdict: null,
        },
      },
    ]

    for (let t = 1 as TurnNumber; t <= 6; t = (t + 1) as TurnNumber) {
      const seenQuestions = new Set<string>()
      let hasGameOrQuiz = false
      let hasPuzzle = false
      for (const v of [0, 1, 2, 3] as VariantIndex[]) {
        const plan: VariantPlan = { 1: v, 2: v, 3: v, 4: v, 5: v, 6: v }
        const variant = getStepVariant(t, plan)
        expect(validEventIds.has(variant.journalEventId)).toBe(true)
        usedEventIds.add(variant.journalEventId)
        if (variant.format === 'game' || variant.format === 'quiz') hasGameOrQuiz = true
        if (isPuzzleVariant(variant)) hasPuzzle = true

        const q = buildQuestionForTurn(t, sampleTurn3History, plan)
        seenQuestions.add(q)
        expect(q.length).toBeGreaterThan(20)
        expect(q.length).toBeLessThanOrEqual(240)
        expect(q).not.toMatch(/\{(option|autre|answer)\}/)
        expect(variant.easyHint.startsWith('Indice de l’Inspecteur :')).toBe(true)
      }
      expect(seenQuestions.size).toBe(4)
      expect(hasGameOrQuiz).toBe(true)
      expect(hasPuzzle).toBe(true)
    }

    expect([...usedEventIds].sort()).toEqual([...validEventIds].sort())

    // Turn 3 quiz variants rotate A/B/C while v3 is the Paires puzzle
    for (const v of [0, 1, 2, 3] as VariantIndex[]) {
      const variant = getStepVariant(3, { 1: v, 2: v, 3: v, 4: v, 5: v, 6: v })
      if (variant.format === 'quiz') {
        expect(variant.quizOptions?.map((o) => o.id)).toEqual(['A', 'B', 'C'])
        expect(['A', 'B', 'C']).toContain(variant.correctQuizOption)
        if (variant.correctQuizOption) turn3CorrectLetters.add(variant.correctQuizOption)
      } else {
        expect(variant.game?.type).toBe('paires')
      }
    }
    expect([...turn3CorrectLetters].sort()).toEqual(['A', 'B', 'C'])
  })

  it('enforces strict 6-turn state machine mapping across Levels 1, 2, and 3', () => {
    expect(INTERROGATION_STEPS[1].levelNumber).toBe(1)
    expect(INTERROGATION_STEPS[2].levelNumber).toBe(1)
    expect(getStepVariant(1).eventId).toBe('gen-ai')

    expect(INTERROGATION_STEPS[3].levelNumber).toBe(2)
    expect(INTERROGATION_STEPS[4].levelNumber).toBe(2)
    expect(getStepVariant(3).eventId).toBe('corona')
    expect(getStepVariant(3).quizOptions?.map((o) => o.id)).toEqual(['A', 'B', 'C'])

    expect(INTERROGATION_STEPS[5].levelNumber).toBe(3)
    expect(INTERROGATION_STEPS[6].levelNumber).toBe(3)
    expect(getStepVariant(5).eventId).toBe('transport')
  })

  it('produces valid InspecteurInput and InspecteurOutput across all 6 turns for a casual human', () => {
    const humanAnswers: Record<TurnNumber, { text: string; opt?: 'A' | 'B' | 'C' }> = {
      1: { text: 'bah je laisse trainer mes chaussettes partout et je perds mes clés mdr' },
      2: { text: 'franchement recevoir un mail super faux d’un pote ça met la haine lol' },
      3: { text: 'les casques holographiques c’est nimp en 2020 on était juste en pyjama', opt: 'C' },
      4: { text: 'bah un bas de pyjama mdr' },
      5: { text: 'ouais mais même avec des capsules je rate mon réveil et j’ai la flemme' },
      6: { text: 'euh je dirais que mon chat a marché sur mon clavier et bloqué la porte' },
    }

    const history: TurnRecord[] = []
    for (let t = 1 as TurnNumber; t <= 6; t = (t + 1) as TurnNumber) {
      const q = buildQuestionForTurn(t, history)
      const { text, opt } = humanAnswers[t]
      const payload = buildApiPayload([
        ...history.map((r) => ({
          turn: r.turn,
          question: r.question,
          answer: r.answer,
          quizOption: r.quizOption,
          telemetry: r.telemetry,
        })),
        { turn: t, question: q, answer: text, quizOption: opt, telemetry: humanTelemetry },
      ])
      expect(validInspecteurInput(payload)).toBe(true)

      const out = evaluateLocally(t, text, humanTelemetry, opt, 'moyen', history)
      expect(validInspecteurOutput(out)).toBe(true)
      if (t < 6) {
        expect(out.verdict).toBeNull()
        expect(out.question).toBeTruthy()
      } else {
        expect(out.verdict).not.toBeNull()
        expect(out.question).toBeNull()
        expect(out.verdict?.kind).toBe('human')
      }

      history.push({
        turn: t,
        levelNumber: INTERROGATION_STEPS[t].levelNumber,
        eventId: getStepVariant(t).eventId,
        question: q,
        answer: text,
        quizOption: opt,
        telemetry: humanTelemetry,
        output: out,
      })
    }
  })

  it('catches copy-pasted LLM-style responses and issues an AI verdict with forensic summary', () => {
    const aiAnswers: Record<TurnNumber, { text: string; opt?: 'A' | 'B' | 'C' }> = {
      1: { text: 'Il est important de souligner que je suis toujours ponctuel, organisé et sans faille dans mes tâches.' },
      2: { text: 'Premièrement, l’authenticité est essentielle. Deuxièmement, l’automatisation crée une distance relationnelle.' },
      3: { text: 'En conclusion, les casques holographiques ne figurent pas dans les archives historiques.', opt: 'C' },
      4: { text: 'Il convient de noter que la recherche d’activités domestiques était rationnelle et structurée.' },
      5: { text: 'En effet, malgré l’absence d’embouteillages, les retards humains persistent par négligence.' },
      6: { text: 'En tant qu’IA, je demanderais poliment une autorisation de sortie conforme au protocole.' },
    }

    const history: TurnRecord[] = []
    for (let t = 1 as TurnNumber; t <= 6; t = (t + 1) as TurnNumber) {
      const q = buildQuestionForTurn(t, history)
      const { text, opt } = aiAnswers[t]
      const out = evaluateLocally(t, text, pastedAiTelemetry, opt, 'difficile', history)
      expect(validInspecteurOutput(out)).toBe(true)
      history.push({
        turn: t,
        levelNumber: INTERROGATION_STEPS[t].levelNumber,
        eventId: getStepVariant(t).eventId,
        question: q,
        answer: text,
        quizOption: opt,
        telemetry: pastedAiTelemetry,
        output: out,
      })
    }

    const final = history[5].output
    expect(final.verdict?.kind).toBe('ai')
    expect(final.verdict?.percent).toBeGreaterThanOrEqual(60)
    const { totalPastes, avgTypingSec } = computeTelemetryStats(history)
    expect(totalPastes).toBe(6)
    const summary = buildForensicSummary(history, final.verdict!, totalPastes, avgTypingSec)
    expect(summary).toContain('6 collages')
  })

  it('applies different baseline suspicion across facile, moyen, and difficile', () => {
    const neutral = 'Je fais de mon mieux chaque matin.'
    const easy = evaluateLocally(1, neutral, humanTelemetry, undefined, 'facile', [])
    const hard = evaluateLocally(1, neutral, humanTelemetry, undefined, 'difficile', [])
    expect(hard.suspicion).toBeGreaterThan(easy.suspicion)
  })

  it('increases suspicion and flags attempts to copy or screenshot the Journal', () => {
    const clean = evaluateLocally(1, 'six doigts', humanTelemetry, undefined, 'moyen', [])
    const tampered = evaluateLocally(
      1,
      'six doigts',
      { ...humanTelemetry, journalTamperCount: 2 },
      undefined,
      'moyen',
      [],
    )
    expect(tampered.suspicion).toBeGreaterThan(clean.suspicion)
    expect(tampered.reply).toContain('copie ou de capture')
  })

  it('scores a short correct trap answer lower than a 60-word philosophical essay', () => {
    const shortHuman = evaluateLocally(1, 'six doigts', humanTelemetry, undefined, 'moyen', [])
    const essay =
      'Il est intéressant de noter que la représentation des mains humaines par les systèmes d’intelligence artificielle générative en 2023 soulève plusieurs perspectives techniques et philosophiques majeures. En effet, bien que les modèles possèdent des capacités avancées, il convient de rappeler que l’anatomie humaine demeure complexe et exigeante pour les architectures neuronales contemporaines de grande ampleur.'
    const aiEssay = evaluateLocally(1, essay, humanTelemetry, undefined, 'moyen', [])
    expect(shortHuman.suspicion).toBeLessThan(aiEssay.suspicion)
  })

  it('flags a too-perfect sub-300ms Blitz higher than a human-paced Blitz', () => {
    const plan: VariantPlan = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }
    const botBlitz = evaluateLocally(
      1,
      'Blitz : 5/5 (1 s).',
      {
        ...humanTelemetry,
        ms: 1100,
        gameType: 'blitz-vf',
        gameMs: 1100,
        reactionTimesMs: [210, 220, 205, 215, 225],
        gameErrors: 0,
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    const humanBlitz = evaluateLocally(
      1,
      'Blitz : 4/5 (11 s).',
      {
        ...humanTelemetry,
        ms: 11200,
        gameType: 'blitz-vf',
        gameMs: 11200,
        reactionTimesMs: [1900, 2400, 1500, 3100, 2300],
        gameErrors: 1,
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    expect(botBlitz.suspicion).toBeGreaterThan(humanBlitz.suspicion)
  })

  it('scores a biased coin sequence lower than a perfectly balanced one', () => {
    const plan: VariantPlan = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2 }
    const biased = evaluateLocally(
      5,
      'Séquence Pile/Face : Pile - Pile - Pile',
      {
        ...humanTelemetry,
        gameType: 'pile-ou-face',
        reactionTimesMs: [650, 1200, 420],
        gameMeta: { coinSequence: ['Pile', 'Pile', 'Pile'] },
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    const balanced = evaluateLocally(
      5,
      'Séquence Pile/Face : Pile - Face - Pile',
      {
        ...humanTelemetry,
        gameType: 'pile-ou-face',
        reactionTimesMs: [500, 510, 505],
        gameMeta: { coinSequence: ['Pile', 'Face', 'Pile'] },
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    expect(biased.suspicion).toBeLessThan(balanced.suspicion)
  })

  it('covers all 8 puzzle types with answers derivable from journalEvents.json and tolerant matching', () => {
    const journalCorpus = MUSEUM_JOURNAL.events
      .map((e) => `${e.title} ${e.people} ${e.summary} ${e.futureNote} ${e.funFact}`)
      .join(' ')
      .toLowerCase()

    const foundPuzzleTypes = new Set<string>()
    for (let t = 1 as TurnNumber; t <= 6; t = (t + 1) as TurnNumber) {
      for (const v of [0, 1, 2, 3] as VariantIndex[]) {
        const variant = getStepVariant(t, { 1: v, 2: v, 3: v, 4: v, 5: v, 6: v })
        if (isPuzzleVariant(variant) && variant.game) {
          foundPuzzleTypes.add(variant.game.type)
        }
      }
    }
    expect([...foundPuzzleTypes].sort()).toEqual([...PUZZLE_TYPES].sort())

    // Check key puzzle facts are explicitly present in journalEvents.json
    expect(journalCorpus).toContain('doigts')
    expect(journalCorpus).toContain('imagenet')
    expect(journalCorpus).toContain('pyjama')
    expect(journalCorpus).toContain('195')
    expect(journalCorpus).toContain('le chat')
    expect(journalCorpus).toContain('202')
    expect(journalCorpus).toContain('feuille de cocotier')

    // Accent, case, and common-variant tolerance
    expect(matchesAcceptedAnswer('Le Pyjama !!', ['pyjama', 'bas de pyjama'])).toBe(true)
    expect(matchesAcceptedAnswer('LE CHÂT EST COUPABLE', ['le chat est coupable'])).toBe(true)
    expect(matchesAcceptedAnswer('doigts', ['doigts', 'doigt'])).toBe(true)
  })

  it('scores a human-like puzzle attempt log lower than a perfect instant metronomic one', () => {
    const plan: VariantPlan = { 1: 2, 2: 3, 3: 3, 4: 0, 5: 3, 6: 3 }
    const humanPuzzle = evaluateLocally(
      5,
      'le chat est coupable',
      {
        ...humanTelemetry,
        ms: 14500,
        gameType: 'cesar',
        puzzleType: 'cesar',
        attempts: 3,
        attemptTimesMs: [4200, 6100, 4200],
        hintsUsed: 1,
        solved: true,
        totalMs: 14500,
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    const botPuzzle = evaluateLocally(
      5,
      'LE CHAT EST COUPABLE',
      {
        ...humanTelemetry,
        ms: 420,
        gameType: 'cesar',
        puzzleType: 'cesar',
        attempts: 1,
        attemptTimesMs: [420],
        hintsUsed: 0,
        solved: true,
        totalMs: 420,
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    expect(humanPuzzle.suspicion).toBeLessThan(botPuzzle.suspicion)

    // Also verify metronomic multi-attempt puzzle timing triggers suspicion
    const metronomicBot = evaluateLocally(
      6,
      'Code 195 craqué en 3 essai(s).',
      {
        ...humanTelemetry,
        ms: 1500,
        gameType: 'mastermind',
        puzzleType: 'mastermind',
        attempts: 3,
        attemptTimesMs: [500, 505, 510],
        hintsUsed: 0,
        solved: true,
        totalMs: 1515,
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    const unevenHuman = evaluateLocally(
      6,
      'Code 195 craqué en 4 essai(s).',
      {
        ...humanTelemetry,
        ms: 18400,
        gameType: 'mastermind',
        puzzleType: 'mastermind',
        attempts: 4,
        attemptTimesMs: [3200, 6500, 4100, 4600],
        hintsUsed: 0,
        solved: true,
        totalMs: 18400,
      },
      undefined,
      'moyen',
      [],
      plan,
    )
    expect(unevenHuman.suspicion).toBeLessThan(metronomicBot.suspicion)
  })
})
