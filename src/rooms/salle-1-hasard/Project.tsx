import { useState } from 'react'
import { Button, Panel } from '../../kit'
import type { CroupierOutput } from '../../core/aiSchema'
import type { ProjectProps } from '../../kit'

const CLUE = 'La lampe verte voit tout. Elle n’aime pas être vue.'

// Small working example: spin, miss, ask the croupier, do the action, the year comes out, complete().
// Replace it with the real roulette.
export default function Project({ ctx }: ProjectProps) {
  const [spin, setSpin] = useState(0)
  const [actionDone, setActionDone] = useState(false)
  const [outcome, setOutcome] = useState<string | null>(null)
  const [talk, setTalk] = useState<CroupierOutput | null>(null)
  const hard = ctx.level === 'difficile'

  const turn = async () => {
    const n = spin + 1
    const won = actionDone
    const result = won ? 'l’année 2009' : `${Math.floor(Math.random() * 37)}`
    setSpin(n)
    setOutcome(result)
    const out = await ctx.askAI<CroupierOutput>('croupier', {
      level: ctx.level,
      spin: n,
      hintStage: hard ? 0 : (Math.min(3, n) as 1 | 2 | 3),
      lastBet: 'rouge',
      outcome: result,
      actionDone,
      clue: CLUE,
    })
    setTalk(out)
    if (won) ctx.complete({ note: 'L’année 2009 est sortie.' })
  }

  return (
    <Panel title="Exemple : une roue, une année" className="room-project">
      <p className="room-project__card">Indice : {CLUE}</p>
      <p>Chance que l’année sorte : <strong>{actionDone ? '100 %' : '0 %'}</strong></p>
      {outcome && <p>La bille s’arrête sur {outcome}.</p>}
      {talk && <p className="room-project__remark">{talk.remark}{talk.hint && <> {talk.hint}</>}</p>}
      <div className="room-project__row">
        <Button variant="primary" onClick={() => void turn()}>Lancer la roue</Button>
        <Button onClick={() => setActionDone(true)} aria-pressed={actionDone}>{actionDone ? 'La lampe verte est éteinte' : 'Éteindre la lampe verte'}</Button>
      </div>
    </Panel>
  )
}
