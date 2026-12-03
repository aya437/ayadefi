// The one final quiz, opened by the core after a team calls complete(). Only this sets 0 to 1.
import { useEffect, useRef, useState } from 'react'
import { answerQuiz, prepareQuiz, QUIZ_RULES, startQuiz, type QuizQuestion } from '../core/quiz'
import { speak } from '../core/speak'
import { useProgress, useSettings } from '../core/store'
import { announce, useUi } from '../core/ui'
import { sfx } from '../core/audio'
import { Button, Timer } from '../kit'
import { loadTrial } from './RoomScene'
import { playUnlock } from './unlock'
import { luneSays } from './Lune'

export function Quiz() {
  const room = useUi((s) => s.quizFor)
  const level = useProgress((s) => s.p.level ?? 'moyen')
  const timerOn = useSettings((s) => s.timer)
  const [qs, setQs] = useState<QuizQuestion[] | null>(null)
  const [state, setState] = useState(startQuiz)
  const [seed, setSeed] = useState(() => Date.now() % 100000)
  const first = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!room) return
    let alive = true
    void loadTrial(room).then((m) => {
      if (!alive) return
      setQs(prepareQuiz(m.quiz, level, seed))
      setState(startQuiz())
    })
    void speak('quiz-1')
    return () => {
      alive = false
    }
  }, [room, level, seed])

  useEffect(() => first.current?.focus(), [qs, state.index])

  if (!room || !qs) return null
  const rule = QUIZ_RULES[level]
  const q = qs[Math.min(state.index, qs.length - 1)]
  const close = () => {
    useUi.getState().set({ quizFor: null })
    setQs(null)
  }
  const choose = (i: number) => {
    const next = answerQuiz(state, qs, level, i)
    setState(next)
    if (next.lastCorrect === false) {
      sfx('fail')
      announce('Ce n’est pas la bonne réponse.')
    } else sfx('click')
    if (next.status === 'passed') {
      useProgress.getState().setTrialDone(room)
      close()
      void playUnlock(room)
    }
    if (next.status === 'failed') {
      void speak('quiz-2')
      luneSays('failed')
    }
  }
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="quiz-q">
      <div className="quiz k-panel">
        <p className="quiz__meta">
          Dernière serrure · question {Math.min(state.index + 1, qs.length)} sur {qs.length}
          {rule.mistakes === Infinity ? ' · essais libres' : rule.mistakes === 1 ? ' · une erreur permise' : ' · aucune erreur'}
        </p>
        {state.status === 'failed' ? (
          <>
            <h2 id="quiz-q" ref={first} tabIndex={-1}>Presque.</h2>
            <p>La serrure n’a pas cédé. Les questions changent d’ordre à chaque essai.</p>
            <div className="quiz__actions">
              <Button variant="primary" onClick={() => setSeed((s) => s + 1)}>Recommencer tout de suite</Button>
              <Button onClick={close}>Revenir plus tard</Button>
            </div>
          </>
        ) : (
          <>
            <h2 id="quiz-q" ref={first} tabIndex={-1}>{q.q}</h2>
            {level === 'difficile' && timerOn && <Timer seconds={rule.timer} resetKey={`${seed}:${state.index}`} onEnd={() => choose(-1)} />}
            <div className="quiz__choices">
              {q.choices.map((c, i) => (
                <Button key={c} onClick={() => choose(i)}>{c}</Button>
              ))}
            </div>
            {state.lastCorrect === false && rule.retryQuestion && <p className="quiz__hint" role="alert">Pas tout à fait. Essayez encore.</p>}
            <Button variant="quiet" onClick={close}>Fermer</Button>
          </>
        )}
      </div>
    </div>
  )
}
