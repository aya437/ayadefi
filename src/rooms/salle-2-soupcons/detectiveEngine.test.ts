import { describe, expect, it } from 'vitest'
import { validInspecteurInput, validInspecteurOutput } from '../../core/aiSchema'
import {
  INTERROGATION_STEPS,
  MUSEUM_JOURNAL,
  buildApiPayload,
  buildForensicSummary,
  buildQuestionForTurn,
  computeTelemetryStats,
  evaluateLocally,
  type TurnNumber,
  type TurnRecord,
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

  it('enforces strict 6-turn state machine mapping across Levels 1, 2, and 3', () => {
    expect(INTERROGATION_STEPS[1].levelNumber).toBe(1)
    expect(INTERROGATION_STEPS[2].levelNumber).toBe(1)
    expect(INTERROGATION_STEPS[1].eventId).toBe('gen-ai')

    expect(INTERROGATION_STEPS[3].levelNumber).toBe(2)
    expect(INTERROGATION_STEPS[4].levelNumber).toBe(2)
    expect(INTERROGATION_STEPS[3].eventId).toBe('corona')
    expect(INTERROGATION_STEPS[3].quizOptions?.map((o) => o.id)).toEqual(['A', 'B', 'C'])

    expect(INTERROGATION_STEPS[5].levelNumber).toBe(3)
    expect(INTERROGATION_STEPS[6].levelNumber).toBe(3)
    expect(INTERROGATION_STEPS[5].eventId).toBe('transport')
  })

  it('produces valid InspecteurInput and InspecteurOutput across all 6 turns for a casual human', () => {
    const humanAnswers: Record<TurnNumber, { text: string; opt?: 'A' | 'B' | 'C' }> = {
      1: { text: 'bah je laisse trainer mes chaussettes partout et je perds mes clés mdr' },
      2: { text: 'franchement recevoir un mail super faux d’un pote ça met la haine lol' },
      3: { text: 'les casques holographiques c’est nimp en 2020 on était juste en pyjama', opt: 'C' },
      4: { text: 'les gens qui applaudissaient le soir ou faisaient du levain genre boulangers' },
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
        eventId: INTERROGATION_STEPS[t].eventId,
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
        eventId: INTERROGATION_STEPS[t].eventId,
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
})
