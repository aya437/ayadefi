// Interface layers of the story: skip, the black of the Grand Oubli, the blank first page, the lamp in the pocket.
// Staged properly in prompt 11.
import { useState } from 'react'
import { navigate } from '../core/router'
import { useProgress } from '../core/store'
import { Button, MoonIcon, Panel } from '../kit'
import { useStory } from './story'
import { useMapUi } from './mapUi'
import { UI } from '../content/texts'

export function SkipSequence() {
  const skip = useStory((s) => s.skip)
  if (!skip) return null
  return (
    <Button className="skip-seq no-glitch" onClick={skip}>
      {UI.skip}
    </Button>
  )
}

export function OubliOverlay() {
  const phase = useStory((s) => s.oubli?.phase)
  if (!phase || phase === 'losing') return null
  return <div className={`oubli-black is-${phase}`} aria-hidden="true" />
}

/** After the Grand Oubli: the first page again, blank ticket, as if nothing had ever happened. */
export function ForgottenWelcome() {
  const finale = useProgress((s) => s.p.finale)
  const placed = useProgress((s) => s.p.lampPlaced)
  const oubli = useStory((s) => s.oubli)
  const [closed, setClosed] = useState(() => sessionStorage.getItem('dc:grey-welcome') === '1')
  if (finale !== 'forgotten' || placed || oubli || closed) return null
  const close = () => {
    sessionStorage.setItem('dc:grey-welcome', '1')
    setClosed(true)
  }
  return (
    <div className="overlay overlay--grey" role="dialog" aria-modal="true" aria-labelledby="grey-title">
      <Panel className="onboard is-grey" title={UI.greyTitle} labelledBy="grey-title">
        <p>{UI.greyText}</p>
        <p className="onboard__note">{UI.greyNote}</p>
        <div className="onboard__actions">
          <Button variant="primary" onClick={() => { close(); useMapUi.getState().select('futur-3') }}>{UI.followLamp}</Button>
          <Button variant="quiet" onClick={close}>{UI.lookAround}</Button>
        </div>
      </Panel>
    </div>
  )
}

/** The 20 W lamp, from the end of trial 3 until it is set down in the Vault. */
export function LampInPocket() {
  const p = useProgress((s) => s.p)
  if (!p.lampFound || p.lampPlaced || p.finale === 'restored') return null
  const forgotten = p.finale === 'forgotten'
  return (
    <button
      type="button"
      className={`hand-item no-glitch${forgotten ? ' is-calling' : ''}`}
      onClick={() => {
        if (location.pathname !== '/') navigate('/')
        useMapUi.getState().select('futur-3')
      }}
      aria-label={forgotten ? 'L’ampoule, seule lumière restante, tire vers la dernière porte' : 'L’ampoule de 20 watts, dans votre poche'}
    >
      <MoonIcon phase={0.18} size={28} />
      <span>{forgotten ? UI.lampCalling : UI.lampPocket}</span>
    </button>
  )
}
