import { useState } from 'react'
import { Button, Panel } from '../../kit'
import type { ProjectProps } from '../../kit'

const BRICKS = ['Accepter tous les cookies', 'Vidéo en lecture automatique', 'Inscrivez-vous à la lettre', 'Télécharger (faux bouton)', 'Notification', 'Chargement infini']

// Small working example: break every brick of the wall (here with clicks), then complete().
// Replace it with the real brick breaker.
export default function Project({ ctx }: ProjectProps) {
  const [broken, setBroken] = useState<string[]>([])
  const hit = (b: string) => {
    const next = [...broken, b]
    setBroken(next)
    if (next.length === BRICKS.length) ctx.complete({ score: next.length, note: 'Le mur est tombé. Il y avait une ampoule derrière.' })
  }
  return (
    <Panel title="Exemple : un mur à casser" className="room-project">
      <div className="room-project__row">
        {BRICKS.map((b) => (
          <Button key={b} disabled={broken.includes(b)} onClick={() => hit(b)}>{broken.includes(b) ? 'Cassé' : b}</Button>
        ))}
      </div>
      <p aria-live="polite">{broken.length} sur {BRICKS.length}</p>
    </Panel>
  )
}
