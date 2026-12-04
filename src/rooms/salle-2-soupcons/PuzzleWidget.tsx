import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, Label } from '../../kit'
import {
  matchesAcceptedAnswer,
  type GameConfig,
  type OrderItem,
  type PairItem,
  type TurnTelemetry,
} from './detectiveEngine'

export interface PuzzleSubmitPayload {
  answer: string
  telemetry: TurnTelemetry
}

interface PuzzleWidgetProps {
  game: GameConfig
  busy: boolean
  reducedMotion: boolean
  onComplete: (payload: PuzzleSubmitPayload) => void
}

const PENDU_QUIPS = [
  'Non. Mon collègue le robot l’aurait trouvé en 2 ms.',
  'Raté. Mon café refroidit à vue d’œil.',
  'Mauvaise lettre. Le formulaire 46-B s’allonge.',
  'Toujours pas. Vous tapez avec des moufles ?',
  'Erreur. Un témoin suspect note votre hésitation.',
  'Dernière erreur possible avant que le dossier prenne feu.',
]

export function PuzzleWidget({ game, busy, reducedMotion, onComplete }: PuzzleWidgetProps) {
  switch (game.type) {
    case 'anagramme':
      return <AnagrammePuzzle game={game} busy={busy} onComplete={onComplete} />
    case 'pendu':
      return <PenduPuzzle game={game} busy={busy} onComplete={onComplete} />
    case 'ordre':
      return <OrdrePuzzle items={game.items} busy={busy} onComplete={onComplete} />
    case 'devinette':
      return <DevinettePuzzle game={game} busy={busy} onComplete={onComplete} />
    case 'cesar':
      return <CesarPuzzle game={game} busy={busy} onComplete={onComplete} />
    case 'qui-suis-je':
      return <QuiSuisJePuzzle game={game} busy={busy} onComplete={onComplete} />
    case 'mastermind':
      return <MastermindPuzzle code={game.code} maxAttempts={game.maxAttempts} busy={busy} onComplete={onComplete} />
    case 'paires':
      return <PairesPuzzle pairs={game.pairs} durationSec={game.durationSec} busy={busy} reducedMotion={reducedMotion} onComplete={onComplete} />
    default:
      return null
  }
}

function AnagrammePuzzle({
  game,
  busy,
  onComplete,
}: {
  game: Extract<GameConfig, { type: 'anagramme' }>
  busy: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [guess, setGuess] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [attemptTimes, setAttemptTimes] = useState<number[]>([])
  const startedAtRef = useRef(Date.now())
  const lastAtRef = useRef(Date.now())
  const pastedRef = useRef(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!guess.trim() || busy) return
    const now = Date.now()
    const nextAttempts = attempts + 1
    const nextTimes = [...attemptTimes, Math.max(40, now - lastAtRef.current)]
    lastAtRef.current = now

    const ok = matchesAcceptedAnswer(guess, game.acceptedAnswers)
    if (ok || nextAttempts >= 3) {
      const totalMs = Math.max(80, now - startedAtRef.current)
      onComplete({
        answer: guess.trim().slice(0, 400),
        telemetry: {
          ms: totalMs,
          pasted: pastedRef.current,
          pasteCount: pastedRef.current ? 1 : 0,
          pastedChars: pastedRef.current ? guess.length : 0,
          keystrokes: guess.length,
          gameType: 'anagramme',
          puzzleType: 'anagramme',
          attempts: nextAttempts,
          attemptTimesMs: nextTimes,
          solved: ok,
          totalMs,
        },
      })
      return
    }

    setAttempts(nextAttempts)
    setAttemptTimes(nextTimes)
    setFeedback(`Pas tout à fait (${nextAttempts}/3). Mon collègue robot soupire.`)
  }

  return (
    <form className="s2-game" onSubmit={handleSubmit}>
      <div className="s2-game__head">
        <Label tone="brass">Anagramme</Label>
        <span>Essai {attempts + 1}/3</span>
      </div>
      <p className="s2-game__target" aria-label={`Lettres mélangées : ${game.scrambled}`}>
        {game.scrambled}
      </p>
      {feedback && <p className="s2-game__warning" role="status">{feedback}</p>}
      <label className="room-project__label" htmlFor="s2-anagramme">
        Mot reconstitué
      </label>
      <input
        id="s2-anagramme"
        type="text"
        maxLength={60}
        value={guess}
        disabled={busy}
        onPaste={() => { pastedRef.current = true }}
        onChange={(e) => setGuess(e.target.value)}
      />
      <div className="room-project__row">
        <Button variant="primary" type="submit" disabled={busy || !guess.trim()}>
          Vérifier l’anagramme
        </Button>
      </div>
    </form>
  )
}

function PenduPuzzle({
  game,
  busy,
  onComplete,
}: {
  game: Extract<GameConfig, { type: 'pendu' }>
  busy: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [guessed, setGuessed] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])
  const [quip, setQuip] = useState<string | null>(null)
  const [times, setTimes] = useState<number[]>([])
  const startedAtRef = useRef(Date.now())
  const lastAtRef = useRef(Date.now())
  const targetLetters = [...new Set(game.word.toUpperCase().split(''))]

  const finish = (solved: boolean, nextWrong: string[], nextTimes: number[]) => {
    const totalMs = Math.max(80, Date.now() - startedAtRef.current)
    onComplete({
      answer: solved ? `${game.word} (trouvé, ${nextWrong.length} erreur(s))` : `Pendu raté (${nextWrong.length} erreurs)`,
      telemetry: {
        ms: totalMs,
        pasted: false,
        pasteCount: 0,
        pastedChars: 0,
        keystrokes: nextTimes.length,
        gameType: 'pendu',
        puzzleType: 'pendu',
        attempts: nextTimes.length,
        attemptTimesMs: nextTimes,
        wrongLetters: nextWrong,
        solved,
        totalMs,
      },
    })
  }

  const pickLetter = (letter: string) => {
    if (busy || guessed.includes(letter) || wrong.includes(letter)) return
    const now = Date.now()
    const nextTimes = [...times, Math.max(30, now - lastAtRef.current)]
    lastAtRef.current = now

    if (game.word.toUpperCase().includes(letter)) {
      const nextGuessed = [...guessed, letter]
      setGuessed(nextGuessed)
      setTimes(nextTimes)
      setQuip(null)
      if (targetLetters.every((l) => nextGuessed.includes(l))) {
        finish(true, wrong, nextTimes)
      }
    } else {
      const nextWrong = [...wrong, letter]
      setWrong(nextWrong)
      setTimes(nextTimes)
      setQuip(PENDU_QUIPS[(nextWrong.length - 1) % PENDU_QUIPS.length])
      if (nextWrong.length >= game.maxMistakes) {
        finish(false, nextWrong, nextTimes)
      }
    }
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  return (
    <div className="s2-game">
      <div className="s2-game__head">
        <span>{game.categoryLabel}</span>
        <span>Erreurs : {wrong.length}/{game.maxMistakes}</span>
      </div>
      <div className="s2-pendu-row">
        <svg width="72" height="72" viewBox="0 0 80 80" aria-hidden="true" className="s2-pendu-svg">
          <line x1="10" y1="74" x2="54" y2="74" stroke="currentColor" strokeWidth="3" />
          <line x1="22" y1="74" x2="22" y2="10" stroke="currentColor" strokeWidth="3" />
          <line x1="22" y1="10" x2="54" y2="10" stroke="currentColor" strokeWidth="3" />
          <line x1="54" y1="10" x2="54" y2="20" stroke="currentColor" strokeWidth="2" />
          {wrong.length >= 1 && <circle cx="54" cy="26" r="6" fill="none" stroke="#ffb95a" strokeWidth="2" />}
          {wrong.length >= 2 && <line x1="54" y1="32" x2="54" y2="50" stroke="#ffb95a" strokeWidth="2" />}
          {wrong.length >= 3 && <line x1="54" y1="37" x2="44" y2="44" stroke="#ffb95a" strokeWidth="2" />}
          {wrong.length >= 4 && <line x1="54" y1="37" x2="64" y2="44" stroke="#ffb95a" strokeWidth="2" />}
          {wrong.length >= 5 && <line x1="54" y1="50" x2="46" y2="62" stroke="#ffb95a" strokeWidth="2" />}
          {wrong.length >= 6 && <line x1="54" y1="50" x2="62" y2="62" stroke="#ffb95a" strokeWidth="2" />}
        </svg>
        <p className="s2-pendu-word" aria-label="Mot à deviner">
          {game.word
            .toUpperCase()
            .split('')
            .map((ch) => (guessed.includes(ch) ? ch : '_'))
            .join(' ')}
        </p>
      </div>
      {quip && <p className="s2-game__warning" role="status">{quip}</p>}
      <div className="s2-letters" role="group" aria-label="Choisir une lettre">
        {alphabet.map((l) => {
          const used = guessed.includes(l) || wrong.includes(l)
          return (
            <Button key={l} variant="plain" className="s2-letter-btn" disabled={busy || used} onClick={() => pickLetter(l)}>
              {l}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

function OrdrePuzzle({
  items,
  busy,
  onComplete,
}: {
  items: OrderItem[]
  busy: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [list, setList] = useState<OrderItem[]>(items)
  const [attempts, setAttempts] = useState(0)
  const [times, setTimes] = useState<number[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)
  const startedAtRef = useRef(Date.now())
  const lastAtRef = useRef(Date.now())

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= list.length) return
    const next = [...list]
    ;[next[index], next[target]] = [next[target], next[index]]
    setList(next)
  }

  const checkOrder = () => {
    if (busy) return
    const now = Date.now()
    const nextAttempts = attempts + 1
    const nextTimes = [...times, Math.max(40, now - lastAtRef.current)]
    lastAtRef.current = now

    const sorted = list.every((it, idx) => idx === 0 || list[idx - 1].year <= it.year)
    if (sorted || nextAttempts >= 3) {
      const totalMs = Math.max(80, now - startedAtRef.current)
      onComplete({
        answer: `Ordre proposé : ${list.map((i) => i.year).join(' → ')}`,
        telemetry: {
          ms: totalMs,
          pasted: false,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: nextAttempts,
          gameType: 'ordre',
          puzzleType: 'ordre',
          attempts: nextAttempts,
          attemptTimesMs: nextTimes,
          gameErrors: sorted ? 0 : 1,
          solved: sorted,
          totalMs,
        },
      })
      return
    }
    setAttempts(nextAttempts)
    setTimes(nextTimes)
    setFeedback(`Chronologie bancale (${nextAttempts}/3). Ouvrez le Journal pour vérifier les dates.`)
  }

  return (
    <div className="s2-game">
      <div className="s2-game__head">
        <Label tone="brass">Chronologie</Label>
        <span>Essai {attempts + 1}/3</span>
      </div>
      {feedback && <p className="s2-game__warning" role="status">{feedback}</p>}
      <ul className="s2-order-list">
        {list.map((item, idx) => (
          <li key={item.id} className="s2-order-item">
            <span>{item.label}</span>
            <div className="s2-order-btns">
              <Button variant="plain" disabled={busy || idx === 0} aria-label={`Monter : ${item.label}`} onClick={() => move(idx, -1)}>
                Monter
              </Button>
              <Button variant="plain" disabled={busy || idx === list.length - 1} aria-label={`Descendre : ${item.label}`} onClick={() => move(idx, 1)}>
                Descendre
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Button variant="primary" disabled={busy} onClick={checkOrder}>
        Valider l’ordre
      </Button>
    </div>
  )
}

function DevinettePuzzle({
  game,
  busy,
  onComplete,
}: {
  game: Extract<GameConfig, { type: 'devinette' }>
  busy: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [guess, setGuess] = useState('')
  const [riddleIdx, setRiddleIdx] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [times, setTimes] = useState<number[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)
  const startedAtRef = useRef(Date.now())
  const lastAtRef = useRef(Date.now())
  const pastedRef = useRef(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!guess.trim() || busy) return
    const now = Date.now()
    const nextAttempts = attempts + 1
    const nextTimes = [...times, Math.max(40, now - lastAtRef.current)]
    lastAtRef.current = now

    const ok = matchesAcceptedAnswer(guess, game.acceptedAnswers)
    if (ok || nextAttempts >= 3) {
      const totalMs = Math.max(80, now - startedAtRef.current)
      onComplete({
        answer: guess.trim().slice(0, 400),
        telemetry: {
          ms: totalMs,
          pasted: pastedRef.current,
          pasteCount: pastedRef.current ? 1 : 0,
          pastedChars: pastedRef.current ? guess.length : 0,
          keystrokes: guess.length,
          gameType: 'devinette',
          puzzleType: 'devinette',
          attempts: nextAttempts,
          attemptTimesMs: nextTimes,
          hintsUsed: riddleIdx,
          solved: ok,
          totalMs,
        },
      })
      return
    }
    setAttempts(nextAttempts)
    setTimes(nextTimes)
    setFeedback(`Pas encore (${nextAttempts}/3). Révélez un indice si besoin.`)
  }

  return (
    <form className="s2-game" onSubmit={handleSubmit}>
      <div className="s2-game__head">
        <Label tone="brass">Devinette</Label>
        <span>Essai {attempts + 1}/3</span>
      </div>
      {game.riddles.slice(0, riddleIdx + 1).map((line, i) => (
        <p key={i} className="s2-game__statement">{line}</p>
      ))}
      {riddleIdx + 1 < game.riddles.length && (
        <Button variant="quiet" onClick={() => setRiddleIdx((n) => Math.min(game.riddles.length - 1, n + 1))}>
          Révéler une ligne de plus
        </Button>
      )}
      {feedback && <p className="s2-game__warning" role="status">{feedback}</p>}
      <label className="room-project__label" htmlFor="s2-devinette">
        Votre réponse (1 à 3 mots)
      </label>
      <input
        id="s2-devinette"
        type="text"
        maxLength={80}
        value={guess}
        disabled={busy}
        onPaste={() => { pastedRef.current = true }}
        onChange={(e) => setGuess(e.target.value)}
      />
      <Button variant="primary" type="submit" disabled={busy || !guess.trim()}>
        Répondre à l’énigme
      </Button>
    </form>
  )
}

function CesarPuzzle({
  game,
  busy,
  onComplete,
}: {
  game: Extract<GameConfig, { type: 'cesar' }>
  busy: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [guess, setGuess] = useState('')
  const [hintsUsed, setHintsUsed] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [times, setTimes] = useState<number[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)
  const startedAtRef = useRef(Date.now())
  const lastAtRef = useRef(Date.now())
  const pastedRef = useRef(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!guess.trim() || busy) return
    const now = Date.now()
    const nextAttempts = attempts + 1
    const nextTimes = [...times, Math.max(40, now - lastAtRef.current)]
    lastAtRef.current = now

    const ok = matchesAcceptedAnswer(guess, game.acceptedAnswers)
    if (ok || nextAttempts >= 3) {
      const totalMs = Math.max(80, now - startedAtRef.current)
      onComplete({
        answer: guess.trim().slice(0, 400),
        telemetry: {
          ms: totalMs,
          pasted: pastedRef.current,
          pasteCount: pastedRef.current ? 1 : 0,
          pastedChars: pastedRef.current ? guess.length : 0,
          keystrokes: guess.length,
          gameType: 'cesar',
          puzzleType: 'cesar',
          attempts: nextAttempts,
          attemptTimesMs: nextTimes,
          hintsUsed,
          solved: ok,
          totalMs,
        },
      })
      return
    }
    setAttempts(nextAttempts)
    setTimes(nextTimes)
    setFeedback(`Mauvais décodage (${nextAttempts}/3). Décalez de -${game.shift} dans l’alphabet.`)
  }

  return (
    <form className="s2-game" onSubmit={handleSubmit}>
      <div className="s2-game__head">
        <Label tone="brass">Code César (+{game.shift})</Label>
        <span>Essai {attempts + 1}/3</span>
      </div>
      <p className="s2-game__target">{game.encoded}</p>
      {hintsUsed > 0 && <p className="s2-hint">Aide : N → L, G → E, E → C.</p>}
      {feedback && <p className="s2-game__warning" role="status">{feedback}</p>}
      <div className="room-project__row">
        <Button variant="quiet" onClick={() => setHintsUsed((h) => h + 1)}>
          Aide sur le décalage
        </Button>
      </div>
      <label className="room-project__label" htmlFor="s2-cesar">
        Phrase décodée
      </label>
      <input
        id="s2-cesar"
        type="text"
        maxLength={100}
        value={guess}
        disabled={busy}
        onPaste={() => { pastedRef.current = true }}
        onChange={(e) => setGuess(e.target.value)}
      />
      <Button variant="primary" type="submit" disabled={busy || !guess.trim()}>
        Déchiffrer
      </Button>
    </form>
  )
}

function QuiSuisJePuzzle({
  game,
  busy,
  onComplete,
}: {
  game: Extract<GameConfig, { type: 'qui-suis-je' }>
  busy: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [revealed, setRevealed] = useState(1)
  const [pickId, setPickId] = useState<string | null>(null)
  const startedAtRef = useRef(Date.now())

  const submit = () => {
    if (!pickId || busy) return
    const totalMs = Math.max(80, Date.now() - startedAtRef.current)
    const choiceLabel = game.choices.find((c) => c.id === pickId)?.label ?? pickId
    onComplete({
      answer: choiceLabel,
      telemetry: {
        ms: totalMs,
        pasted: false,
        pasteCount: 0,
        pastedChars: 0,
        keystrokes: 1,
        gameType: 'qui-suis-je',
        puzzleType: 'qui-suis-je',
        attempts: 1,
        hintsUsed: revealed - 1,
        solved: pickId === game.answerId,
        totalMs,
      },
    })
  }

  return (
    <div className="s2-game">
      <div className="s2-game__head">
        <Label tone="brass">Portrait-robot</Label>
        <span>Indices utilisés : {revealed}/3</span>
      </div>
      {game.clues.slice(0, revealed).map((c, i) => (
        <p key={i} className="s2-game__statement">
          Indice {i + 1} : {c}
        </p>
      ))}
      {revealed < game.clues.length && (
        <Button variant="quiet" onClick={() => setRevealed((r) => Math.min(game.clues.length, r + 1))}>
          Révéler l’indice suivant (+soupçon)
        </Button>
      )}
      <div className="s2-quiz" role="group" aria-label="Quel événement du Journal ?">
        {game.choices.map((c) => (
          <Button
            key={c.id}
            variant="plain"
            className={`s2-quiz__opt ${pickId === c.id ? 'is-selected' : ''}`}
            aria-pressed={pickId === c.id}
            onClick={() => setPickId(c.id)}
          >
            {c.label}
          </Button>
        ))}
      </div>
      <Button variant="primary" disabled={busy || !pickId} onClick={submit}>
        Identifier l’archive
      </Button>
    </div>
  )
}

function MastermindPuzzle({
  code,
  maxAttempts,
  busy,
  onComplete,
}: {
  code: string
  maxAttempts: number
  busy: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [guess, setGuess] = useState('')
  const [rows, setRows] = useState<Array<{ guess: string; msg: string }>>([])
  const [times, setTimes] = useState<number[]>([])
  const startedAtRef = useRef(Date.now())
  const lastAtRef = useRef(Date.now())

  const submitTry = (e: FormEvent) => {
    e.preventDefault()
    const clean = guess.replace(/\D/g, '').slice(0, 3)
    if (clean.length !== 3 || busy) return
    const now = Date.now()
    const nextTimes = [...times, Math.max(40, now - lastAtRef.current)]
    lastAtRef.current = now

    let exact = 0
    let misplaced = 0
    for (let i = 0; i < 3; i++) {
      if (clean[i] === code[i]) exact++
      else if (code.includes(clean[i])) misplaced++
    }
    const solved = clean === code
    const msg = solved ? 'Code accepté.' : `${exact} bien placé(s), ${misplaced} mal placé(s).`
    const nextRows = [...rows, { guess: clean, msg }]

    if (solved || nextRows.length >= maxAttempts) {
      const totalMs = Math.max(80, now - startedAtRef.current)
      onComplete({
        answer: solved ? `Code ${clean} craqué en ${nextRows.length} essai(s).` : `Code raté (${clean}).`,
        telemetry: {
          ms: totalMs,
          pasted: false,
          pasteCount: 0,
          pastedChars: 0,
          keystrokes: nextTimes.length * 3,
          gameType: 'mastermind',
          puzzleType: 'mastermind',
          attempts: nextRows.length,
          attemptTimesMs: nextTimes,
          solved,
          totalMs,
        },
      })
      return
    }

    setRows(nextRows)
    setTimes(nextTimes)
    setGuess('')
  }

  return (
    <form className="s2-game" onSubmit={submitTry}>
      <div className="s2-game__head">
        <Label tone="brass">Mastermind · 3 chiffres</Label>
        <span>Essai {rows.length + 1}/{maxAttempts}</span>
      </div>
      {rows.length > 0 && (
        <ul className="s2-mastermind-log">
          {rows.map((r, i) => (
            <li key={i}>
              <strong>{r.guess}</strong> : {r.msg}
            </li>
          ))}
        </ul>
      )}
      <label className="room-project__label" htmlFor="s2-mastermind">
        Entrez 3 chiffres
      </label>
      <input
        id="s2-mastermind"
        type="text"
        inputMode="numeric"
        maxLength={3}
        value={guess}
        disabled={busy}
        onChange={(e) => setGuess(e.target.value.replace(/\D/g, '').slice(0, 3))}
      />
      <Button variant="primary" type="submit" disabled={busy || guess.length !== 3}>
        Tester le code
      </Button>
    </form>
  )
}

function PairesPuzzle({
  pairs,
  durationSec,
  busy,
  reducedMotion,
  onComplete,
}: {
  pairs: PairItem[]
  durationSec: number
  busy: boolean
  reducedMotion: boolean
  onComplete: (p: PuzzleSubmitPayload) => void
}) {
  const [rightOrder] = useState<PairItem[]>(() => [...pairs].sort((a, b) => a.right.localeCompare(b.right)))
  const [leftSel, setLeftSel] = useState<string | null>(null)
  const [matchedIds, setMatchedIds] = useState<string[]>([])
  const [errors, setErrors] = useState(0)
  const [times, setTimes] = useState<number[]>([])
  const [secLeft, setSecLeft] = useState(durationSec)
  const [quip, setQuip] = useState<string | null>(null)
  const startedAtRef = useRef(Date.now())
  const lastAtRef = useRef(Date.now())
  const doneRef = useRef(false)

  useEffect(() => {
    const id = setInterval(() => {
      const rem = Math.max(0, durationSec - Math.floor((Date.now() - startedAtRef.current) / 1000))
      setSecLeft(rem)
      if (rem === 0 && !doneRef.current) {
        doneRef.current = true
        clearInterval(id)
        const totalMs = Date.now() - startedAtRef.current
        onComplete({
          answer: `Temps écoulé sur les Paires (${matchedIds.length}/${pairs.length}).`,
          telemetry: {
            ms: totalMs,
            pasted: false,
            pasteCount: 0,
            pastedChars: 0,
            keystrokes: times.length,
            gameType: 'paires',
            puzzleType: 'paires',
            attempts: times.length + 1,
            attemptTimesMs: times,
            gameErrors: errors + 1,
            solved: false,
            totalMs,
          },
        })
      }
    }, reducedMotion ? 1000 : 250)
    return () => clearInterval(id)
  }, [durationSec, errors, matchedIds.length, onComplete, pairs.length, reducedMotion, times])

  const clickRight = (rightPairId: string) => {
    if (!leftSel || busy || doneRef.current || matchedIds.includes(rightPairId)) return
    const now = Date.now()
    const nextTimes = [...times, Math.max(30, now - lastAtRef.current)]
    lastAtRef.current = now

    if (leftSel === rightPairId) {
      const nextMatched = [...matchedIds, rightPairId]
      setMatchedIds(nextMatched)
      setLeftSel(null)
      setTimes(nextTimes)
      setQuip(null)
      if (nextMatched.length >= pairs.length) {
        doneRef.current = true
        const totalMs = now - startedAtRef.current
        onComplete({
          answer: `4 paires reliées (${errors} erreur(s)).`,
          telemetry: {
            ms: totalMs,
            pasted: false,
            pasteCount: 0,
            pastedChars: 0,
            keystrokes: nextTimes.length,
            gameType: 'paires',
            puzzleType: 'paires',
            attempts: nextTimes.length,
            attemptTimesMs: nextTimes,
            gameErrors: errors,
            solved: true,
            totalMs,
          },
        })
      }
    } else {
      setErrors((e) => e + 1)
      setTimes(nextTimes)
      setLeftSel(null)
      setQuip('Mauvaise paire. Même mon café froid voit que ça ne colle pas.')
    }
  }

  return (
    <div className="s2-game">
      <div className="s2-game__head">
        <span>Paires : {matchedIds.length}/{pairs.length}</span>
        <span>{secLeft} s</span>
      </div>
      {quip && <p className="s2-game__warning" role="status">{quip}</p>}
      <div className="s2-pairs-grid">
        <div className="s2-pairs-col" role="group" aria-label="Années">
          {pairs.map((p) => {
            const done = matchedIds.includes(p.id)
            return (
              <Button
                key={p.id}
                variant="plain"
                className={`s2-quiz__opt ${leftSel === p.id ? 'is-selected' : ''} ${done ? 'is-matched' : ''}`}
                disabled={busy || done}
                aria-pressed={leftSel === p.id}
                onClick={() => setLeftSel(p.id)}
              >
                {done ? `[OK] ${p.left}` : p.left}
              </Button>
            )
          })}
        </div>
        <div className="s2-pairs-col" role="group" aria-label="Pièces à conviction">
          {rightOrder.map((p) => {
            const done = matchedIds.includes(p.id)
            return (
              <Button
                key={p.id}
                variant="plain"
                className={`s2-quiz__opt ${done ? 'is-matched' : ''}`}
                disabled={busy || done || !leftSel}
                onClick={() => clickRight(p.id)}
              >
                {done ? `[OK] ${p.right}` : p.right}
              </Button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
