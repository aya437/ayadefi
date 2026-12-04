import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from 'react'
import type { InspecteurOutput } from '../../core/aiSchema'
import { useUi } from '../../core/ui'
import { Button, Label, Panel, type ProjectProps } from '../../kit'
import { GameWidget, type GameSubmitPayload } from './GameWidget'
import {
  INTERROGATION_STEPS,
  MUSEUM_JOURNAL,
  buildApiPayload,
  buildForensicSummary,
  buildQuestionForTurn,
  computeTelemetryStats,
  evaluateLocally,
  getJournalEventForTurn,
  getStepVariant,
  type QuizOptionId,
  type TurnNumber,
  type TurnRecord,
  type TurnTelemetry,
  type VariantIndex,
  type VariantPlan,
} from './detectiveEngine'
import './salle2.css'

type Phase = 'interrogation' | 'verdict'
type ConfessionChoice = 'human' | 'ai' | null

function shuffledVariants(): VariantIndex[] {
  const arr: VariantIndex[] = [0, 1, 2, 3]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function Project({ ctx }: ProjectProps) {
  const decksRef = useRef<Record<TurnNumber, VariantIndex[]>>({
    1: shuffledVariants(),
    2: shuffledVariants(),
    3: shuffledVariants(),
    4: shuffledVariants(),
    5: shuffledVariants(),
    6: shuffledVariants(),
  })

  const drawPlan = (): VariantPlan => {
    const draw = (t: TurnNumber): VariantIndex => {
      if (decksRef.current[t].length === 0) decksRef.current[t] = shuffledVariants()
      return decksRef.current[t].pop() ?? 0
    }
    const t3 = draw(3)
    return { 1: draw(1), 2: draw(2), 3: t3, 4: t3, 5: draw(5), 6: draw(6) }
  }

  const [variantPlan, setVariantPlan] = useState<VariantPlan>(() => drawPlan())
  const [turn, setTurn] = useState<TurnNumber>(1)
  const [phase, setPhase] = useState<Phase>('interrogation')
  const [history, setHistory] = useState<TurnRecord[]>([])
  const [answer, setAnswer] = useState('')
  const [quizOption, setQuizOption] = useState<QuizOptionId | null>(null)
  const [journalOpen, setJournalOpen] = useState(false)
  const [journalShielded, setJournalShielded] = useState(false)
  const [journalAlert, setJournalAlert] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [confession, setConfession] = useState<ConfessionChoice>(null)

  const questionShownAtRef = useRef<number>(Date.now())
  const firstKeyAtRef = useRef<number | null>(null)
  const pastedRef = useRef<boolean>(false)
  const pasteCountRef = useRef<number>(0)
  const pastedCharsRef = useRef<number>(0)
  const keystrokesRef = useRef<number>(0)
  const journalTamperRef = useRef<number>(0)
  const mountedRef = useRef<boolean>(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Anti-screenshot & anti-shortcut shields while Journal is open
  useEffect(() => {
    if (!journalOpen) return

    const flag = (msg: string, shield: boolean) => {
      journalTamperRef.current += 1
      setJournalAlert(msg)
      if (shield) setJournalShielded(true)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      const mod = e.ctrlKey || e.metaKey
      if (k === 'printscreen' || (e.shiftKey && mod && ['3', '4', '5', 's'].includes(k))) {
        e.preventDefault()
        flag('Capture d’écran détectée : archives masquées.', true)
        return
      }
      if (mod && ['c', 'x', 'a', 'p', 's', 'u'].includes(k)) {
        e.preventDefault()
        flag('Raccourci bloqué dans le Journal (Formulaire 46-B).', k === 'p')
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'printscreen') {
        flag('Touche Impr.Écran interceptée : archives masquées.', true)
        navigator.clipboard?.writeText('Copie interdite par Turing-46.').catch(() => {})
      }
    }

    const onBlur = () => flag('Fenêtre quittée pendant la lecture du Journal : bouclier activé.', true)
    const onVisibility = () => {
      if (document.hidden) flag('Changement d’onglet détecté pendant la lecture du Journal.', true)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [journalOpen])

  const resetTelemetry = () => {
    questionShownAtRef.current = Date.now()
    firstKeyAtRef.current = null
    pastedRef.current = false
    pasteCountRef.current = 0
    pastedCharsRef.current = 0
    keystrokesRef.current = 0
    journalTamperRef.current = 0
  }

  const handleRestart = () => {
    setVariantPlan(drawPlan())
    setTurn(1)
    setPhase('interrogation')
    setHistory([])
    setAnswer('')
    setQuizOption(null)
    setJournalOpen(false)
    setJournalShielded(false)
    setJournalAlert(null)
    setBusy(false)
    setConfession(null)
    resetTelemetry()
    void ctx.say('On reprend à zéro. Nouvelles pièces à conviction.', 'Inspecteur Turing-46')
  }

  const step = INTERROGATION_STEPS[turn]
  const variant = getStepVariant(turn, variantPlan)
  const activeEvent = getJournalEventForTurn(turn, variantPlan)
  const currentQuestion = buildQuestionForTurn(turn, history, variantPlan)
  const lastRecord = history[history.length - 1] ?? null
  const currentSuspicion =
    lastRecord?.output.suspicion ?? (ctx.level === 'difficile' ? 56 : ctx.level === 'facile' ? 42 : 50)

  const submitAnswer = async (finalAnswer: string, telemetry: TurnTelemetry, selectedQuiz?: QuizOptionId) => {
    if (busy) return
    setBusy(true)
    const enrichedTelemetry: TurnTelemetry = {
      ...telemetry,
      ms: ctx.settings.timer ? telemetry.ms : null,
      journalTamperCount: journalTamperRef.current,
    }

    try {
      const payload = buildApiPayload(
        [
          ...history.map((r) => ({
            turn: r.turn,
            question: r.question,
            answer: r.answer,
            quizOption: r.quizOption,
            telemetry: r.telemetry,
          })),
          {
            turn,
            question: currentQuestion,
            answer: finalAnswer,
            quizOption: selectedQuiz,
            telemetry: enrichedTelemetry,
          },
        ],
        variantPlan,
      )

      const remoteOutput = await ctx.askAI<InspecteurOutput>('inspecteur', payload)
      if (!mountedRef.current) return

      const isOffline = useUi.getState().offlineAI
      const localOutput = evaluateLocally(
        turn,
        finalAnswer,
        enrichedTelemetry,
        selectedQuiz,
        ctx.level,
        history,
        variantPlan,
      )
      const finalOutput: InspecteurOutput = isOffline
        ? localOutput
        : {
            ...remoteOutput,
            question:
              turn >= 6
                ? null
                : buildQuestionForTurn(
                    (turn + 1) as TurnNumber,
                    [
                      ...history,
                      {
                        turn,
                        levelNumber: step.levelNumber,
                        eventId: variant.journalEventId,
                        question: currentQuestion,
                        answer: finalAnswer,
                        quizOption: selectedQuiz,
                        telemetry: enrichedTelemetry,
                        output: remoteOutput,
                      },
                    ],
                    variantPlan,
                  ),
          }

      const record: TurnRecord = {
        turn,
        levelNumber: step.levelNumber,
        eventId: variant.journalEventId,
        question: currentQuestion,
        answer: finalAnswer,
        quizOption: selectedQuiz,
        telemetry: enrichedTelemetry,
        output: finalOutput,
      }

      const nextHistory = [...history, record]
      setHistory(nextHistory)
      setAnswer('')
      setQuizOption(null)
      setJournalOpen(false)
      setJournalShielded(false)
      setJournalAlert(null)
      resetTelemetry()

      if (finalOutput.contradiction) ctx.glitch('trace')
      void ctx.say(finalOutput.reply, 'Inspecteur Turing-46')

      if (turn >= 6) {
        setPhase('verdict')
      } else {
        setTurn((turn + 1) as TurnNumber)
        if (turn === 2 || turn === 4) void ctx.speak('s2-ask')
      }
    } finally {
      if (mountedRef.current) setBusy(false)
    }
  }

  const handleTextFormSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (busy || !answer.trim() || (variant.quizOptions && !quizOption)) return
    const typingOrigin = firstKeyAtRef.current ?? questionShownAtRef.current
    const ms = Math.max(80, Date.now() - typingOrigin)
    void submitAnswer(
      answer.trim().slice(0, 400),
      {
        ms,
        pasted: pastedRef.current,
        pasteCount: pasteCountRef.current,
        pastedChars: pastedCharsRef.current,
        keystrokes: keystrokesRef.current,
      },
      variant.quizOptions ? quizOption ?? undefined : undefined,
    )
  }

  const handleGameComplete = (gamePayload: GameSubmitPayload) => {
    void submitAnswer(gamePayload.answer, gamePayload.telemetry)
  }

  const handleClaimBadge = async () => {
    if (claimed) return
    setClaimed(true)
    const lastVerdict = history[history.length - 1]?.output.verdict
    const score = lastVerdict?.percent ?? currentSuspicion
    const note =
      lastVerdict?.kind === 'human'
        ? 'Passe Conservateur Humain Certifié délivré par Turing-46.'
        : 'Tamponné au Poste de Contrôle.'
    await ctx.speak('s2-end')
    ctx.complete({ score, note })
  }

  const orderedEvents = [activeEvent, ...MUSEUM_JOURNAL.events.filter((ev) => ev.id !== activeEvent.id)]

  const renderHeader = () => (
    <div className="s2-topbar">
      <div className="s2-meta">
        <Label tone={phase === 'verdict' ? 'amber' : 'brass'}>
          {phase === 'verdict' ? 'Verdict final' : `${step.levelTitle} · Tour ${turn}/6`}
        </Label>
        {ctx.level === 'difficile' && <Label tone="accent">Nuit blanche</Label>}
        {ctx.level === 'facile' && <Label tone="grey">Nuit douce</Label>}
      </div>
      <div className="s2-actions-top">
        {phase === 'interrogation' && (
          <Button
            variant={journalOpen ? 'primary' : 'plain'}
            className="s2-journal-btn"
            aria-expanded={journalOpen}
            onClick={() => {
              setJournalAlert(null)
              setJournalShielded(false)
              setJournalOpen((open) => !open)
            }}
          >
            {journalOpen ? 'Revenir aux questions' : 'Consulter le Journal'}
          </Button>
        )}
        <Button variant="quiet" className="s2-exit-btn" onClick={() => ctx.exit()}>
          Quitter l’interrogatoire
        </Button>
      </div>
    </div>
  )

  if (phase === 'verdict') {
    const finalRecord = history[history.length - 1]
    const verdict = finalRecord?.output.verdict ?? {
      kind: 'unsure' as const,
      percent: currentSuspicion,
      reasons: ['Six tours complétés.', 'Rythme analysé.', 'Clôture automatique.'] as [string, string, string],
      doubt: 'Je peux me tromper : la frontière entre humain fatigué et machine reste mince.',
    }
    const { totalPastes, avgTypingSec } = computeTelemetryStats(history)
    const forensicSummary = buildForensicSummary(history, verdict, totalPastes, avgTypingSec, variantPlan)
    const stampText =
      verdict.kind === 'human' ? 'HUMAIN CERTIFIÉ' : verdict.kind === 'ai' ? 'IA ROGUE SUSPECTÉE' : 'DOUTE PERSISTANT'

    const confessionReply =
      confession === 'human'
        ? verdict.kind === 'human'
          ? 'Je le savais. Vos hésitations ne trompent pas. Bienvenue en 2046.'
          : 'Humain pur jus ? Alors votre prose est plus lisse que mon propre code. Chapeau.'
        : confession === 'ai'
          ? verdict.kind === 'ai'
            ? 'Aha. Mes capteurs avaient vu juste. Vous êtes démasqué, collègue de silicium.'
            : 'Une IA qui m’a berné ? Félicitations à votre complice humain.'
          : null

    return (
      <Panel title="Dossier clos · Inspecteur Turing-46" className="room-project s2-panel">
        {renderHeader()}
        <div className="s2-verdict">
          <div
            className={`s2-stamp ${ctx.settings.reducedMotion ? '' : 'is-animated'} ${
              verdict.kind === 'ai' ? 'is-ai' : verdict.kind === 'human' ? 'is-human' : ''
            }`}
          >
            {stampText}
          </div>

          <div className="s2-gauge">
            <div className="s2-gauge__head">
              <span>Score de soupçon IA</span>
              <strong>{verdict.percent} %</strong>
            </div>
            <div className="s2-gauge__track" role="progressbar" aria-valuenow={verdict.percent} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`s2-gauge__fill ${verdict.percent >= 60 ? 'is-high' : verdict.percent <= 40 ? 'is-low' : ''}`}
                style={{ width: `${verdict.percent}%` }}
              />
            </div>
          </div>

          <p className="s2-verdict__summary">{forensicSummary}</p>

          <div>
            <Label tone="brass">Trois indices retenus</Label>
            <ul className="s2-verdict__reasons">
              {verdict.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          <p className="s2-verdict__doubt">
            <strong>Part de doute :</strong> {verdict.doubt}
          </p>

          <div>
            <p className="s2-privacy">Confession test jury (facultative) :</p>
            <div className="room-project__row">
              <Button variant={confession === 'human' ? 'primary' : 'plain'} aria-pressed={confession === 'human'} onClick={() => setConfession('human')}>
                Je réponds moi-même
              </Button>
              <Button variant={confession === 'ai' ? 'primary' : 'plain'} aria-pressed={confession === 'ai'} onClick={() => setConfession('ai')}>
                Je fais répondre une IA
              </Button>
            </div>
            {confessionReply && <p className="room-project__remark">{confessionReply}</p>}
          </div>

          <div className="s2-verdict__actions">
            <Button variant="primary" onClick={() => void handleClaimBadge()} disabled={claimed}>
              {claimed ? 'Tampon validé' : 'Recevoir le tampon (Accès Musée)'}
            </Button>
            <Button variant="plain" onClick={handleRestart}>
              Recommencer l’interrogatoire
            </Button>
            <Button variant="quiet" className="s2-exit-btn" onClick={() => ctx.exit()}>
              Quitter l’interrogatoire
            </Button>
          </div>
        </div>
      </Panel>
    )
  }

  return (
    <Panel title="Le Poste de Contrôle · Turing-46" className="room-project s2-panel">
      {renderHeader()}

      {journalOpen ? (
        <div
          className="s2-journal"
          aria-label="Journal du Musée"
          onCopy={(e) => {
            e.preventDefault()
            journalTamperRef.current += 1
            setJournalAlert('Copie interdite dans le Journal du Musée.')
          }}
          onContextMenu={(e) => {
            e.preventDefault()
            journalTamperRef.current += 1
            setJournalAlert('Menu contextuel bloqué dans le Journal.')
          }}
        >
          <p className="s2-privacy">Archives protégées : copie, impression et captures surveillées.</p>
          {journalAlert && (
            <p className="s2-journal__alert" role="status">
              {journalAlert}
            </p>
          )}
          <div className="s2-journal__wrap">
            <div className={`s2-journal__list ${journalShielded ? 'is-shielded' : ''}`}>
              {orderedEvents.map((ev) => {
                const isCurrent = ev.id === activeEvent.id
                return (
                  <article key={ev.id} className={`s2-entry ${isCurrent ? 'is-current' : ''}`}>
                    <div className="s2-entry__head">
                      <Label tone={isCurrent ? 'amber' : 'brass'}>
                        {isCurrent ? `Archive active · ${ev.year}` : ev.year}
                      </Label>
                      <span className="s2-entry__meta">{ev.museumRoom}</span>
                    </div>
                    <h3 className="s2-entry__title">{ev.title}</h3>
                    <p className="s2-entry__body">{ev.summary}</p>
                    <p className="s2-entry__body">{ev.futureNote}</p>
                  </article>
                )
              })}
            </div>
            {journalShielded && (
              <div className="s2-journal__shield">
                <strong>Archives masquées (Formulaire 46-B)</strong>
                <span className="s2-privacy">Perte de focus ou tentative de capture détectée.</span>
                <Button variant="primary" onClick={() => setJournalShielded(false)}>
                  Reprendre la lecture
                </Button>
              </div>
            )}
          </div>
          <div className="room-project__row">
            <Button variant="primary" onClick={() => setJournalOpen(false)}>
              Répondre à l’inspecteur
            </Button>
            <Button variant="quiet" className="s2-exit-btn" onClick={() => ctx.exit()}>
              Quitter l’interrogatoire
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="s2-gauge">
            <div className="s2-gauge__head">
              <span>Aiguille du soupçon · {variant.topicLabel}</span>
              <strong>{currentSuspicion} %</strong>
            </div>
            <div className="s2-gauge__track" role="progressbar" aria-valuenow={currentSuspicion} aria-valuemin={0} aria-valuemax={100}>
              <div
                className={`s2-gauge__fill ${currentSuspicion >= 60 ? 'is-high' : currentSuspicion <= 40 ? 'is-low' : ''}`}
                style={{ width: `${currentSuspicion}%` }}
              />
            </div>
          </div>

          {lastRecord && (
            <div className="s2-remark" aria-live="polite">
              <span className="s2-remark__who">Inspecteur Turing-46</span>
              <span>{lastRecord.output.reply}</span>
              {ctx.level === 'facile' && <p className="s2-remark__reason">Indice relevé : {lastRecord.output.reason}</p>}
            </div>
          )}

          <p className="s2-question">{currentQuestion}</p>

          {ctx.level === 'facile' && <p className="s2-hint">{variant.easyHint}</p>}

          {variant.format === 'game' && variant.game ? (
            <GameWidget
              key={`${turn}-${variantPlan[turn]}`}
              game={variant.game}
              busy={busy}
              reducedMotion={ctx.settings.reducedMotion}
              onComplete={handleGameComplete}
            />
          ) : (
            <form className="s2-form" onSubmit={handleTextFormSubmit}>
              {variant.quizOptions && (
                <div className="s2-quiz" role="group" aria-label="Choix de l’Intrus">
                  {variant.quizOptions.map((opt) => (
                    <Button
                      key={opt.id}
                      variant="plain"
                      className={`s2-quiz__opt ${quizOption === opt.id ? 'is-selected' : ''}`}
                      aria-pressed={quizOption === opt.id}
                      onClick={() => setQuizOption(opt.id)}
                    >
                      {opt.label}
                    </Button>
                  ))}
                </div>
              )}

              <label className="room-project__label" htmlFor="s2-answer">
                {variant.quizOptions
                  ? `Votre justification (${quizOption ? `Option ${quizOption} choisie` : 'choisissez A, B ou C'})`
                  : 'Votre réponse à l’inspecteur'}
              </label>
              <textarea
                id="s2-answer"
                value={answer}
                maxLength={400}
                rows={3}
                disabled={busy}
                placeholder={variant.quizOptions ? 'Justifiez votre choix en une phrase…' : 'Écrivez votre réponse…'}
                onPaste={(e: ClipboardEvent<HTMLTextAreaElement>) => {
                  pastedRef.current = true
                  pasteCountRef.current += 1
                  pastedCharsRef.current += (e.clipboardData?.getData('text') ?? '').length
                  if (firstKeyAtRef.current === null) firstKeyAtRef.current = Date.now()
                }}
                onChange={(e) => {
                  if (firstKeyAtRef.current === null && e.target.value.length > 0) firstKeyAtRef.current = Date.now()
                  keystrokesRef.current += 1
                  setAnswer(e.target.value)
                }}
              />

              <div className="s2-form__foot">
                <p className="s2-privacy">Réponses analysées pour le jeu, non conservées. ({answer.length}/400)</p>
                <Button variant="primary" type="submit" disabled={busy || !answer.trim() || (!!variant.quizOptions && !quizOption)}>
                  {busy ? 'Analyse…' : turn === 6 ? 'Soumettre et voir le verdict' : `Répondre (${turn}/6)`}
                </Button>
              </div>
            </form>
          )}

          {history.length > 0 && (
            <details className="s2-dossier">
              <summary>Dossier d’enquête ({history.length} note{history.length > 1 ? 's' : ''})</summary>
              <ul>
                {history.map((item) => (
                  <li key={item.turn}>
                    <strong>Tour {item.turn} :</strong> {item.output.clue || item.output.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
    </Panel>
  )
}
