// Interface layers of the story: skip, the Grand Oubli, the grey first page, the object in hand, the Veilleur proof.
import { useEffect, useState } from 'react'
import { navigate } from '../core/router'
import { useProgress } from '../core/store'
import { useUi } from '../core/ui'
import { forgettingIndex, simulate, storyIndex, THRESHOLD, WEIGHTS } from '../core/veilleur'
import { Button, MoonIcon, Panel } from '../kit'
import { useStory } from './story'
import { useMapUi } from './mapUi'

export function SkipSequence() {
  const skip = useStory((s) => s.skip)
  if (!skip) return null
  return (
    <Button className="skip-seq no-glitch" onClick={skip}>
      Passer
    </Button>
  )
}

export function OubliOverlay() {
  const phase = useStory((s) => s.oubli?.phase)
  if (!phase || phase === 'losing') return null
  return <div className={`oubli-black is-${phase}`} aria-hidden="true" />
}

/** After the Grand Oubli: the first page, grey and empty, as if nothing had happened. */
export function ForgottenWelcome() {
  const finale = useProgress((s) => s.p.finale)
  const placed = useProgress((s) => s.p.objectPlaced)
  const oubli = useStory((s) => s.oubli)
  const [closed, setClosed] = useState(() => sessionStorage.getItem('dc:grey-welcome') === '1')
  if (finale !== 'forgotten' || placed || oubli || closed) return null
  const close = () => {
    sessionStorage.setItem('dc:grey-welcome', '1')
    setClosed(true)
  }
  return (
    <div className="overlay overlay--grey" role="dialog" aria-modal="true" aria-labelledby="grey-title">
      <Panel className="onboard is-grey" title="Bienvenue au musée" labelledBy="grey-title">
        <p>Bonjour. Bienvenue au musée. C’est votre première visite ?</p>
        <p className="onboard__note">Les salles sont vides. Seul l’objet dans votre main brille encore.</p>
        <div className="onboard__actions">
          <Button variant="primary" onClick={() => { close(); useMapUi.getState().select('futur-3') }}>Suivre la lumière du Veilleur</Button>
          <Button variant="quiet" onClick={close}>Regarder autour</Button>
        </div>
      </Panel>
    </div>
  )
}

/** The Veilleur in the visitor's hand, from the end of room 3 until the finale. */
export function HandItem() {
  const p = useProgress((s) => s.p)
  const has = (p.values['salle-3'] === 1 && p.finale !== 'restored') || p.finale === 'forgotten'
  if (!has || p.objectPlaced) return null
  const forgotten = p.finale === 'forgotten'
  return (
    <button
      type="button"
      className={`hand-item no-glitch${forgotten ? ' is-calling' : ''}`}
      onClick={() => {
        if (forgotten) {
          if (location.pathname !== '/') navigate('/')
          useMapUi.getState().select('futur-3')
        } else useUi.getState().set({ panel: 'veilleur' })
      }}
      aria-label={forgotten ? 'Le Veilleur, dans votre main, tire vers la dernière porte' : 'Le Veilleur, dans votre main'}
    >
      <MoonIcon phase={0.18} size={28} />
      <span>{forgotten ? 'Le Veilleur tire vers la dernière porte' : 'Le Veilleur, dans votre main'}</span>
    </button>
  )
}

/** The forgetting index is shown from the start; one click opens its proof. */
export function VeilleurBadge() {
  const p = useProgress((s) => s.p)
  const done = p.values['salle-1'] + p.values['salle-2'] + p.values['salle-3']
  const value = storyIndex(done, p.finale)
  return (
    <button type="button" className={`veilleur-badge${value >= THRESHOLD ? ' is-over' : ''}`} onClick={() => useUi.getState().set({ panel: 'veilleur' })} aria-label={`Indice d’oubli : ${value} sur 100. Voir la preuve`}>
      Oubli <strong>{value}</strong>
    </button>
  )
}

export function VeilleurProof() {
  const open = useUi((s) => s.panel === 'veilleur')
  const p = useProgress((s) => s.p)
  const [focus, setFocus] = useState<HTMLElement | null>(null)
  useEffect(() => focus?.focus(), [focus])
  if (!open) return null
  const data = simulate()
  const r = forgettingIndex(data, 'corrected')
  const done = p.values['salle-1'] + p.values['salle-2'] + p.values['salle-3']
  const shown = storyIndex(done, p.finale)
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="proof-title">
      <Panel title="D’où vient ce chiffre ?" className="proof" onClose={() => useUi.getState().set({ panel: null })} labelledBy="proof-title">
        <p ref={setFocus} tabIndex={-1}>
          Le Veilleur affiche un indice d’oubli de <strong>{shown}</strong> sur 100 (seuil d’alerte : {THRESHOLD}). C’est une <strong>simulation</strong> : le Veilleur est un objet inventé pour ce musée.
        </p>
        <h3>La règle de calcul</h3>
        <p>
          Lumière (sur {WEIGHTS.light}) + écart d’humidité à 50 % (sur {WEIGHTS.humidity}) + écart de température à 20 °C (sur {WEIGHTS.temperature}) + oubli des visiteurs (sur {WEIGHTS.visits}). La lumière et l’humidité abîment les œuvres ; une œuvre que personne ne visite disparaît autrement.
        </p>
        <h3>Chaque étape</h3>
        <table className="proof__table">
          <tbody>
            {r.steps.map((s) => (
              <tr key={s.label}><th scope="row">{s.label}</th><td>{s.rule}</td><td>{s.value}</td></tr>
            ))}
            <tr><th scope="row">Total de la mesure</th><td>somme des étapes</td><td><strong>{r.value}</strong></td></tr>
          </tbody>
        </table>
        {shown !== Math.round(r.value) && <p className="onboard__note">L’indice affiché suit aussi l’histoire : il monte à chaque salle réveillée, jusqu’à la dernière porte.</p>}
        <h3>Les relevés sources ({data.days} jours)</h3>
        <table className="proof__table proof__table--data">
          <thead><tr><th>Jour</th><th>Lumière (lux)</th><th>Humidité (%)</th><th>Température (°C)</th></tr></thead>
          <tbody>
            {data.readings.map((x) => (
              <tr key={x.day}><td>{x.day + 1}</td><td>{x.lux ?? '—'}</td><td>{x.rh}</td><td>{x.temp}</td></tr>
            ))}
          </tbody>
        </table>
        <p>Visites : jours {data.visits.map((v) => v.day + 1).join(', ')}.</p>
        <Button onClick={() => { useUi.getState().set({ panel: null }); navigate('/salle/3') }}>Vérifier ce chiffre dans l’Atelier du Veilleur</Button>
      </Panel>
    </div>
  )
}
