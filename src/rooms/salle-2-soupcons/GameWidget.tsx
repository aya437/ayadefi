import { useEffect, useRef, useState, type ClipboardEvent, type FormEvent } from 'react'
import { Button, Label } from '../../kit'
import { PuzzleWidget } from './PuzzleWidget'
import { PUZZLE_TYPES, checkForbiddenWords, type GameConfig, type TurnTelemetry } from './detectiveEngine'

export interface GameSubmitPayload {
  answer: string
  telemetry: TurnTelemetry
}

interface GameWidgetProps {
  game: GameConfig
  busy: boolean
  reducedMotion: boolean
  onComplete: (payload: GameSubmitPayload) => void
}

export function GameWidget({ game, busy, reducedMotion, onComplete }: GameWidgetProps) {
  if ((PUZZLE_TYPES as readonly string[]).includes(game.type)) {
    return <PuzzleWidget game={game} busy={busy} reducedMotion={reducedMotion} onComplete={onComplete} />
  }
  switch (game.type) {
    case 'blitz-vf':
      return <BlitzGame statements={game.statements} durationSec={game.durationSec} busy={busy} onComplete={onComplete} />
    case 'mot-interdit':
      return <ForbiddenWordGame forbiddenWords={game.forbiddenWords} busy={busy} onComplete={onComplete} />
    case 'mot-3s':
      return <ThreeSecondsGame durationSec={game.durationSec} promptLabel={game.promptLabel} busy={busy} reducedMotion={reducedMotion} onComplete={onComplete} />
    case 'recopie':
      return <RecopieGame targetText={game.targetText} busy={busy} onComplete={onComplete} />
    case 'pile-ou-face':
      return <CoinFlipGame rounds={game.rounds} busy={busy} onComplete={onComplete} />
    case 'humain-ou-ia':
      return <HumanOrAiGame optionA={game.optionA} optionB={game.optionB} busy={busy} onComplete={onComplete} />
    case 'reflexe':
      return <ReflexGame rounds={game.rounds} busy={busy} onComplete={onComplete} />
    default:
      return null
  }
}

function BlitzGame({
  statements,
  durationSec,
  busy,
  onComplete,
}: {
  statements: Array<{ text: string; truth: boolean }>
  durationSec: number
  busy: boolean
  onComplete: (p: GameSubmitPayload) => void
}) {
  const [idx, setIdx] = useState(0)
  const [leftSec, setLeftSec] = useState(durationSec)
  const [errors, setErrors] = useState(0)
  const [reactions, setReactions] = useState<number[]>([])
  const startedAtRef = useRef(Date.now())
  const cardAtRef = useRef(Date.now())
  const finishedRef = useRef(false)

  useEffect(() => {
    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000)
      const rem = Math.max(0, durationSec - elapsed)
      setLeftSec(rem)
      if (rem === 0 && !finishedRef.current) {
        finishedRef.current = true
        clearInterval(id)
        const missed = statements.length - idx
        const totalErr = errors + Math.max(0, missed)
        const totalMs = Date.now() - startedAtRef.current
        onComplete({
          answer: `Blitz terminé : ${statements.length - totalErr}/${statements.length} en ${Math.round(totalMs / 1000)} s.`,
          telemetry: {
            ms: totalMs,
            pasted: false,
            pasteCount: 0,
            pastedChars: 0,
            keystrokes: reactions.length + 1,
            gameType: 'blitz-vf',
            gameMs: totalMs,
            reactionTimesMs: reactions,
            gameErrors: totalErr,
            gameScore: Math.max(0, statements.length - totalErr),
          },
        })
      }
    }, 250)
    return () => clearInterval(id)
  }, [durationSec, errors, idx, onComplete, reactions, statements.length])

  const pickChoice = (choice: boolean) => {
    if (busy || finishedRef.current) return
    const now = Date.now()
    const rt = Math.max(20, now - cardAtRef.current)
    const nextReactions = [...reactions, rt]
    const wrong = statements[idx].truth !== choice ? 1 : 0
    const nextErrors = errors + wrong

    if (idx + 1 >= statements.length) {
      finishedRef.current = true
      const totalMs = now - startedAtRef.current
      onComplete({
        answer: `Blitz : ${statements.length - nextErrors}/${statements.length} (${Math.round(totalMs / 1000)} s).`,
        telemetry: {
          ms: totalMs,
          pasted: false,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: nextReactions.length,
          gameType: 'blitz-vf',
          gameMs: totalMs,
          reactionTimesMs: nextReactions,
          gameErrors: nextErrors,
          gameScore: statements.length - nextErrors,
        },
      })
      return
    }
    setReactions(nextReactions)
    setErrors(nextErrors)
    setIdx(idx + 1)
    cardAtRef.current = Date.now()
  }

  return (
    <div className="s2-game">
      <div className="s2-game__head">
        <span>Affirmation {idx + 1}/{statements.length}</span>
        <span>{leftSec} s</span>
      </div>
      <p className="s2-game__statement">{statements[idx]?.text}</p>
      <div className="room-project__row">
        <Button variant="primary" disabled={busy} onClick={() => pickChoice(true)}>
          Vrai
        </Button>
        <Button variant="plain" disabled={busy} onClick={() => pickChoice(false)}>
          Faux
        </Button>
      </div>
    </div>
  )
}

function ForbiddenWordGame({
  forbiddenWords,
  busy,
  onComplete,
}: {
  forbiddenWords: string[]
  busy: boolean
  onComplete: (p: GameSubmitPayload) => void
}) {
  const [text, setText] = useState('')
  const startedAtRef = useRef<number | null>(null)
  const pastedRef = useRef(false)
  const pasteCountRef = useRef(0)
  const pastedCharsRef = useRef(0)
  const keystrokesRef = useRef(0)
  const hits = checkForbiddenWords(text, forbiddenWords)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() || busy) return
    const ms = startedAtRef.current ? Math.max(80, Date.now() - startedAtRef.current) : 1200
    onComplete({
      answer: text.trim().slice(0, 400),
      telemetry: {
        ms,
        pasted: pastedRef.current,
        pasteCount: pasteCountRef.current,
        pastedChars: pastedCharsRef.current,
        keystrokes: keystrokesRef.current,
        gameType: 'mot-interdit',
        gameMs: ms,
        gameErrors: hits.length,
        gameMeta: { forbiddenBroken: hits.length > 0 },
      },
    })
  }

  return (
    <form className="s2-game" onSubmit={handleSubmit}>
      <div className="s2-game__head">
        <Label tone="brass">Mots interdits</Label>
        <span>{forbiddenWords.slice(0, 3).join(' · ')}</span>
      </div>
      {hits.length > 0 && (
        <p className="s2-game__warning" role="status">
          Mot interdit repéré : {hits.join(', ')}
        </p>
      )}
      <label className="room-project__label" htmlFor="s2-forbidden">
        Votre réponse sans les mots bannis
      </label>
      <textarea
        id="s2-forbidden"
        rows={3}
        maxLength={400}
        value={text}
        disabled={busy}
        onPaste={(e: ClipboardEvent<HTMLTextAreaElement>) => {
          pastedRef.current = true
          pasteCountRef.current += 1
          pastedCharsRef.current += (e.clipboardData?.getData('text') ?? '').length
          if (startedAtRef.current === null) startedAtRef.current = Date.now()
        }}
        onChange={(e) => {
          if (startedAtRef.current === null && e.target.value.length > 0) startedAtRef.current = Date.now()
          keystrokesRef.current += 1
          setText(e.target.value)
        }}
      />
      <Button variant="primary" type="submit" disabled={busy || !text.trim()}>
        {busy ? 'Analyse…' : 'Envoyer'}
      </Button>
    </form>
  )
}

function ThreeSecondsGame({
  durationSec,
  promptLabel,
  busy,
  reducedMotion,
  onComplete,
}: {
  durationSec: number
  promptLabel: string
  busy: boolean
  reducedMotion: boolean
  onComplete: (p: GameSubmitPayload) => void
}) {
  const [word, setWord] = useState('')
  const [msLeft, setMsLeft] = useState(durationSec * 1000)
  const startedAtRef = useRef(Date.now())
  const pastedRef = useRef(false)
  const submittedRef = useRef(false)
  const wordRef = useRef('')

  useEffect(() => {
    const totalMs = durationSec * 1000
    const id = setInterval(() => {
      const elapsed = Date.now() - startedAtRef.current
      const rem = Math.max(0, totalMs - elapsed)
      setMsLeft(rem)
      if (rem === 0 && !submittedRef.current) {
        submittedRef.current = true
        clearInterval(id)
        const finalWord = wordRef.current.trim() || 'rien'
        onComplete({
          answer: finalWord.slice(0, 400),
          telemetry: {
            ms: totalMs,
            pasted: pastedRef.current,
            pasteCount: pastedRef.current ? 1 : 0,
            pastedChars: pastedRef.current ? finalWord.length : 0,
            keystrokes: finalWord.length,
            gameType: 'mot-3s',
            gameMs: totalMs,
          },
        })
      }
    }, reducedMotion ? 500 : 120)
    return () => clearInterval(id)
  }, [durationSec, onComplete, reducedMotion])

  const submitWord = (e: FormEvent) => {
    e.preventDefault()
    if (busy || submittedRef.current || !word.trim()) return
    submittedRef.current = true
    const ms = Math.max(100, Date.now() - startedAtRef.current)
    onComplete({
      answer: word.trim().slice(0, 400),
      telemetry: {
        ms,
        pasted: pastedRef.current,
        pasteCount: pastedRef.current ? 1 : 0,
        pastedChars: pastedRef.current ? word.length : 0,
        keystrokes: word.length,
        gameType: 'mot-3s',
        gameMs: ms,
      },
    })
  }

  const pct = Math.round((msLeft / (durationSec * 1000)) * 100)

  return (
    <form className="s2-game" onSubmit={submitWord}>
      <div className="s2-game__head">
        <span>{promptLabel}</span>
        <strong>{(msLeft / 1000).toFixed(1)} s</strong>
      </div>
      <div className="s2-gauge__track" aria-hidden="true">
        <div className="s2-gauge__fill" style={{ width: `${pct}%` }} />
      </div>
      <label className="room-project__label" htmlFor="s2-mot3s">
        Un seul mot
      </label>
      <input
        id="s2-mot3s"
        type="text"
        maxLength={60}
        autoFocus
        value={word}
        disabled={busy}
        onPaste={() => {
          pastedRef.current = true
        }}
        onChange={(e) => {
          wordRef.current = e.target.value
          setWord(e.target.value)
        }}
      />
      <Button variant="primary" type="submit" disabled={busy || !word.trim()}>
        Valider ce mot
      </Button>
    </form>
  )
}

function RecopieGame({
  targetText,
  busy,
  onComplete,
}: {
  targetText: string
  busy: boolean
  onComplete: (p: GameSubmitPayload) => void
}) {
  const [typed, setTyped] = useState('')
  const startedAtRef = useRef<number | null>(null)
  const pastedRef = useRef(false)
  const pasteCountRef = useRef(0)
  const keystrokesRef = useRef(0)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!typed.trim() || busy) return
    const ms = startedAtRef.current ? Math.max(100, Date.now() - startedAtRef.current) : 900
    const norm = (s: string) => s.replace(/[’']/g, "'").trim()
    const exact = norm(typed) === norm(targetText)
    onComplete({
      answer: typed.trim().slice(0, 400),
      telemetry: {
        ms,
        pasted: pastedRef.current,
        pasteCount: pasteCountRef.current,
        pastedChars: pastedRef.current ? typed.length : 0,
        keystrokes: keystrokesRef.current,
        gameType: 'recopie',
        gameMs: ms,
        gameErrors: exact ? 0 : 1,
        gameMeta: { copyExactMatch: exact },
      },
    })
  }

  return (
    <form className="s2-game" onSubmit={handleSubmit}>
      <div className="s2-game__head">
        <Label tone="brass">Pièce à recopier</Label>
        <span>Sans coller</span>
      </div>
      <p className="s2-game__target" aria-label={`Texte à recopier : ${targetText}`}>
        {targetText}
      </p>
      <label className="room-project__label" htmlFor="s2-recopie">
        Recopiez à l’identique
      </label>
      <input
        id="s2-recopie"
        type="text"
        maxLength={200}
        value={typed}
        disabled={busy}
        onPaste={(e) => {
          e.preventDefault()
          pastedRef.current = true
          pasteCountRef.current += 1
        }}
        onChange={(e) => {
          if (startedAtRef.current === null && e.target.value.length > 0) startedAtRef.current = Date.now()
          keystrokesRef.current += 1
          setTyped(e.target.value)
        }}
      />
      <Button variant="primary" type="submit" disabled={busy || !typed.trim()}>
        {busy ? 'Vérification…' : 'Soumettre la recopie'}
      </Button>
    </form>
  )
}

function CoinFlipGame({
  rounds,
  busy,
  onComplete,
}: {
  rounds: number
  busy: boolean
  onComplete: (p: GameSubmitPayload) => void
}) {
  const [seq, setSeq] = useState<Array<'Pile' | 'Face'>>([])
  const [rts, setRts] = useState<number[]>([])
  const lastAtRef = useRef(Date.now())
  const startedAtRef = useRef(Date.now())

  const choose = (side: 'Pile' | 'Face') => {
    if (busy) return
    const now = Date.now()
    const nextSeq = [...seq, side]
    const nextRts = [...rts, Math.max(30, now - lastAtRef.current)]
    lastAtRef.current = now

    if (nextSeq.length >= rounds) {
      const totalMs = now - startedAtRef.current
      onComplete({
        answer: `Séquence Pile/Face : ${nextSeq.join(' - ')}`,
        telemetry: {
          ms: totalMs,
          pasted: false,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: nextSeq.length,
          gameType: 'pile-ou-face',
          gameMs: totalMs,
          reactionTimesMs: nextRts,
          gameMeta: { coinSequence: nextSeq },
        },
      })
      return
    }
    setSeq(nextSeq)
    setRts(nextRts)
  }

  return (
    <div className="s2-game">
      <div className="s2-game__head">
        <span>Lancer {seq.length + 1}/{rounds}</span>
        <span>{seq.length > 0 ? seq.join(' · ') : 'Au hasard'}</span>
      </div>
      <div className="room-project__row">
        <Button variant="primary" disabled={busy} onClick={() => choose('Pile')}>
          Pile
        </Button>
        <Button variant="plain" disabled={busy} onClick={() => choose('Face')}>
          Face
        </Button>
      </div>
    </div>
  )
}

function HumanOrAiGame({
  optionA,
  optionB,
  busy,
  onComplete,
}: {
  optionA: string
  optionB: string
  busy: boolean
  onComplete: (p: GameSubmitPayload) => void
}) {
  const [pickOpt, setPickOpt] = useState<'A' | 'B' | null>(null)
  const startedAtRef = useRef(Date.now())

  const submitPick = () => {
    if (!pickOpt || busy) return
    const ms = Math.max(100, Date.now() - startedAtRef.current)
    onComplete({
      answer: `${pickOpt} est le témoin humain.`,
      telemetry: {
        ms,
        pasted: false,
        pasteCount: 0,
        pastedChars: 0,
        keystrokes: 1,
        gameType: 'humain-ou-ia',
        gameMs: ms,
        gameMeta: { humanOrAiPick: pickOpt },
      },
    })
  }

  return (
    <div className="s2-game">
      <div className="s2-quiz" role="group" aria-label="Choisissez le vrai témoin humain">
        <Button
          variant="plain"
          className={`s2-quiz__opt ${pickOpt === 'A' ? 'is-selected' : ''}`}
          aria-pressed={pickOpt === 'A'}
          onClick={() => setPickOpt('A')}
        >
          Témoin A : {optionA}
        </Button>
        <Button
          variant="plain"
          className={`s2-quiz__opt ${pickOpt === 'B' ? 'is-selected' : ''}`}
          aria-pressed={pickOpt === 'B'}
          onClick={() => setPickOpt('B')}
        >
          Témoin B : {optionB}
        </Button>
      </div>
      <Button variant="primary" disabled={busy || !pickOpt} onClick={submitPick}>
        {busy ? 'Analyse…' : 'Désigner l’humain'}
      </Button>
    </div>
  )
}

function ReflexGame({
  rounds,
  busy,
  onComplete,
}: {
  rounds: number
  busy: boolean
  onComplete: (p: GameSubmitPayload) => void
}) {
  const [round, setRound] = useState(0)
  const [ready, setReady] = useState(false)
  const [rts, setRts] = useState<number[]>([])
  const shownAtRef = useRef(0)
  const startedAtRef = useRef(Date.now())

  useEffect(() => {
    setReady(false)
    const delay = 700 + Math.floor(Math.random() * 1100)
    const id = setTimeout(() => {
      shownAtRef.current = Date.now()
      setReady(true)
    }, delay)
    return () => clearTimeout(id)
  }, [round])

  const stamp = () => {
    if (!ready || busy) return
    const rt = Math.max(20, Date.now() - shownAtRef.current)
    const nextRts = [...rts, rt]
    if (round + 1 >= rounds) {
      const totalMs = Date.now() - startedAtRef.current
      onComplete({
        answer: `Réflexes tampon : ${nextRts.join(' ms, ')} ms.`,
        telemetry: {
          ms: totalMs,
          pasted: false,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: nextRts.length,
          gameType: 'reflexe',
          gameMs: totalMs,
          reactionTimesMs: nextRts,
        },
      })
      return
    }
    setRts(nextRts)
    setRound(round + 1)
  }

  return (
    <div className="s2-game">
      <div className="s2-game__head">
        <span>Essai {round + 1}/{rounds}</span>
        <span>{rts.length > 0 ? `Dernier : ${rts[rts.length - 1]} ms` : 'Préparez votre doigt'}</span>
      </div>
      <div className="s2-reflex-zone">
        {ready ? (
          <Button variant="primary" autoFocus disabled={busy} onClick={stamp}>
            Tamponner maintenant
          </Button>
        ) : (
          <span className="s2-privacy">Attendez le signal du tampon…</span>
        )}
      </div>
    </div>
  )
}
