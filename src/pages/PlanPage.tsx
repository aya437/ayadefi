// /plan: the complete museum as a clear HTML page, no 3D. Same rooms, texts, progress, trials and ending.
import { useState } from 'react'
import { BRANCHES, doorState, kindOf, ROOMS, shouldStartGrandOubli, type MemoryId, type RoomId, type TrialId } from '../core/progress'
import { speakAll } from '../core/speak'
import { useRoomContext } from '../core/roomContext'
import { navigate } from '../core/router'
import { useProgress } from '../core/store'
import { expo, rooms, WINGS } from '../content/rooms'
import { Button } from '../kit'
import { Dialogue } from '../kit/Dialogue'
import { Quiz } from '../museum/Quiz'
import { useTrialModule, RoomBoundary } from '../museum/RoomScene'
import { MemoryOverlay } from '../museum/RoomOverlay'
import { stateLabel } from '../museum/MapScene'
import { Carnet, Onboarding, SettingsPanel, TopBar } from '../museum/Overlays'
import { LampInPocket } from '../museum/StoryOverlays'
import { finishTrial } from '../museum/unlock'

function TrialPlain({ id }: { id: TrialId }) {
  const ctx = useRoomContext(id, { onComplete: finishTrial })
  const { mod, error } = useTrialModule(id)
  const Project = mod?.Project
  if (error) return <p>Salle en restauration. Le gardien cherche la clé.</p>
  return Project ? <RoomBoundary resetKey={id} fallback={<p>Salle en restauration.</p>}><Project ctx={ctx} /></RoomBoundary> : <p>Le gardien ouvre la porte…</p>
}

export function PlanPage() {
  const p = useProgress((s) => s.p)
  const jury = useProgress((s) => s.jury)
  const [open, setOpen] = useState<RoomId | null>(null)
  return (
    <main className="plan">
      <TopBar />
      <header>
        <h1>Dernier Croissant</h1>
        <p className="plan__lead">Le musée des réussites de l’Humanité, de 2006 à 2046.</p>
        <p>
          Vous avez écrit une bêtise à une IA obscure, et elle vous a envoyé en 2046. Là-bas, vous avez visité un musée. Vous êtes revenu en 2026, et le souvenir de cette visite s’en va.
          Ce site n’est pas le musée : c’est votre souvenir du musée. C’est pour ça que des portes manquent et que des mots tombent des murs.
        </p>
        <p>
          Selma vous guide. Son badge dit « Guide 100 % humaine ». Vous avez oublié son visage, pas sa voix.
          Neuf salles : trois épreuves, et six souvenirs où l’on entre en 2006 et d’où l’on sort en 2046.
          Ce qui est réel est daté et sourcé, marqué « Archives ». Ce qui vient après 2026 est inventé, marqué « Souvenir de 2046 ».
        </p>
        <p>Version texte, sans 3D : mêmes salles, même progression, même fin.</p>
        {p.finale === 'forgotten' && <p className="plan__oubli">Tout est oublié. Les salles sont grises. Seule l’ampoule, dans votre poche, brille encore. Elle tire vers la chambre forte.</p>}
        {p.finale === 'restored' && <p className="plan__oubli">L’aube est entrée dans le musée.</p>}
        <p><a href="/" onClick={(e) => { e.preventDefault(); navigate('/') }}>Aller au musée en 3D</a></p>
      </header>
      <section aria-labelledby="hall-h">
        <h2 id="hall-h">La salle des Pas perdus</h2>
        <p>Une nef ronde de vingt mètres, des nervures qui se ramifient, le bureau de Selma. Au plafond, un lustre de centaines d’ampoules éteintes : chaque souvenir en allume une branche.</p>
        <h3>Exposition temporaire : 20 ans de Nuit de l’Info, jusqu’à l’aube</h3>
        <ul>{expo.map((c) => <li key={c.id}><strong>{c.title}</strong> ({c.year}, {c.mark}). {c.text}</li>)}</ul>
      </section>
      {BRANCHES.map((b) => (
        <section key={b} aria-labelledby={`b${b}`}>
          <h2 id={`b${b}`}>Aile {b} : {WINGS[b]}</h2>
          <ol className="plan__rooms">
            {ROOMS.filter((id) => rooms[id].branch === b).map((id) => {
              const r = rooms[id]
              const s = doorState(p, id, { jury })
              const enterable = s === 'open' || s === 'shell'
              return (
                <li key={id} className={`plan__room is-${s}`}>
                  <h3>{r.title}{r.year && <span className="plan__year"> {r.year}</span>}</h3>
                  <p>{stateLabel(s)}. {enterable ? `${r.subtitle} « ${r.oneLine} »` : r.fragment}</p>
                  {enterable ? (
                    <Button variant={open === id ? 'plain' : 'primary'} aria-expanded={open === id} onClick={() => {
                      if (shouldStartGrandOubli(useProgress.getState().p, id, { jury })) {
                        // the Grand Oubli, as text: every room is lost, only the lamp remains
                        useProgress.getState().grandOubli()
                        void speakAll(['oubli-1', 'oubli-2', 'oubli-3', 'oubli-4'])
                      }
                      setOpen(open === id ? null : id)
                    }}>
                      {open === id ? 'Sortir de la salle' : 'Entrer'}
                    </Button>
                  ) : r.kind !== 'trial' ? (
                    <p className="plan__hint">{s === 'ajar' ? `Visitez d’abord ${rooms[`passe-${b}` as RoomId].title}.` : `${rooms[`salle-${b}` as RoomId].title} pourrait réveiller ce souvenir.`}</p>
                  ) : <p className="plan__hint">Il faut deux lumières pour ouvrir cette porte.</p>}
                  {open === id && (
                    <div className="plan__inside">
                      {kindOf(id) === 'trial' ? <TrialPlain id={id as TrialId} /> : <MemoryOverlay id={id as MemoryId} />}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      <footer><a href="/credits" onClick={(e) => { e.preventDefault(); navigate('/credits') }}>Crédits et sources</a></footer>
      <Dialogue />
      <LampInPocket />
      <Quiz />
      <Carnet />
      <SettingsPanel />
      <Onboarding />
    </main>
  )
}
