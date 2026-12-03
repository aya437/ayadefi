import { useState } from 'react'
import { Button, Panel } from '../../kit'
import type { InspecteurOutput } from '../../core/aiSchema'
import { inspecteurQuestion } from '../../core/aiFallback'
import type { ProjectProps } from '../../kit'

// Small working example: one question, one answer, the inspector reacts, then complete().
export default function Project({ ctx }: ProjectProps) {
  const question = inspecteurQuestion(0, [])
  const [answer, setAnswer] = useState('')
  const [startedAt] = useState(() => Date.now())
  const [out, setOut] = useState<InspecteurOutput | null>(null)

  const send = async () => {
    const r = await ctx.askAI<InspecteurOutput>('inspecteur', {
      limit: 5,
      answers: [{ question, answer: answer.slice(0, 400), ms: ctx.settings.timer ? Date.now() - startedAt : null, pasted: null }],
    })
    setOut(r)
    void ctx.say(r.reply, 'Inspecteur Turing-46')
  }

  return (
    <Panel title="Exemple : un interrogatoire d’une question" className="room-project">
      <p className="room-project__card">{question}</p>
      {!out ? (
        <form onSubmit={(e) => { e.preventDefault(); void send() }}>
          <label className="room-project__label" htmlFor="s2-answer">Votre réponse (pas d’informations personnelles)</label>
          <textarea id="s2-answer" value={answer} maxLength={400} onChange={(e) => setAnswer(e.target.value)} rows={3} />
          <Button variant="primary" type="submit" disabled={!answer.trim()}>Répondre</Button>
        </form>
      ) : (
        <>
          <p>Soupçon : {out.suspicion} %. {out.reason}</p>
          <Button variant="primary" onClick={async () => { await ctx.speak('s2-end'); ctx.complete({ score: out.suspicion, note: 'Tamponné.' }) }}>Recevoir le tampon</Button>
        </>
      )}
    </Panel>
  )
}
