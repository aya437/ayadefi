import { useMemo, useState } from 'react'
import { Button, Panel } from '../../kit'
import { forgettingIndex, simulate, withAnomaly } from '../../core/veilleur'
import { useProgress } from '../../core/store'
import type { ProjectProps } from '../../kit'

// Small working example: one case (missing reading), initial vs corrected, a decision with a reason, then complete().
export default function Project({ ctx }: ProjectProps) {
  const data = useMemo(() => withAnomaly(simulate(), 'manquante'), [])
  const initial = forgettingIndex(data, 'naive')
  const fixed = forgettingIndex(data, 'corrected')
  const [reason, setReason] = useState('')
  const addDecision = useProgress((s) => s.addDecision)
  const [done, setDone] = useState(false)

  const decide = (choice: 'corriger' | 'garder-le-doute') => {
    addDecision({ caseId: 'manquante', choice, reason: reason.trim().slice(0, 200), at: new Date().toISOString() })
    setDone(true)
  }

  return (
    <Panel title="Exemple : un relevé manquant" className="room-project">
      <p>Indice affiché : <strong>{initial.value}</strong>. Après correction : <strong>{fixed.value}</strong> ({(fixed.value - initial.value).toFixed(1)} points).</p>
      <ul>{fixed.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      {!done ? (
        <>
          <label className="room-project__label" htmlFor="s3-reason">Votre raison</label>
          <input id="s3-reason" value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} />
          <div className="room-project__row">
            <Button disabled={!reason.trim()} onClick={() => decide('corriger')}>Accepter la correction</Button>
            <Button disabled={!reason.trim()} onClick={() => decide('garder-le-doute')}>Garder le doute</Button>
          </div>
        </>
      ) : (
        <Button variant="primary" onClick={() => ctx.complete()}>Terminer l’épreuve</Button>
      )}
    </Panel>
  )
}
