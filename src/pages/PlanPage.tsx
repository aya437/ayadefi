// /plan: the complete museum as a clear HTML page, no 3D. Same rooms, texts, progress, trials and ending.
import { useState } from 'react'
import { doorState, moonPhase, ROOMS, kindOf, shouldStartGrandOubli, type MemoryId, type RoomId, type TrialId } from '../core/progress'
import { speakAll } from '../core/speak'
import { useRoomContext } from '../core/roomContext'
import { navigate } from '../core/router'
import { useProgress } from '../core/store'
import { rooms, hallCases } from '../content/rooms'
import { Button, Label, MoonProgress } from '../kit'
import { Dialogue } from '../kit/Dialogue'
import { Quiz } from '../museum/Quiz'
import { useTrialModule, RoomBoundary } from '../museum/RoomScene'
import { MemoryOverlay } from '../museum/RoomOverlay'
import { stateLabel } from '../museum/MapScene'
import { Carnet, Onboarding, SettingsPanel, TopBar } from '../museum/Overlays'
import { storyIndex } from '../core/veilleur'
import { HandItem, VeilleurProof } from '../museum/StoryOverlays'

function TrialPlain({ id }: { id: TrialId }) {
  const ctx = useRoomContext(id)
  const { mod, error } = useTrialModule(id)
  const Project = mod?.Project
  if (error) return <p>Cette salle est en restauration.</p>
  return Project ? <RoomBoundary resetKey={id} fallback={<p>Cette salle est en restauration.</p>}><Project ctx={ctx} /></RoomBoundary> : <p>Chargement…</p>
}

export function PlanPage() {
  const p = useProgress((s) => s.p)
  const jury = useProgress((s) => s.jury)
  const [open, setOpen] = useState<RoomId | null>(null)
  const trials = (Object.values(p.values) as number[]).reduce((a, b) => a + b, 0)
  return (
    <main className="plan">
      <TopBar />
      <header>
        <h1>Dernier Croissant</h1>
        <p>Le musée des réussites de l’Humanité, de 2006 à 2046. Version texte, sans 3D : même salles, même progression, même fin.</p>
        <MoonProgress phase={moonPhase(p)} label={`La lune est pleine à ${Math.round(moonPhase(p) * 100)} %`} />
        <p>Indice d’oubli du Veilleur (simulation) : <strong>{storyIndex(trials, p.finale)}</strong> sur 100.</p>
        {p.finale === 'forgotten' && <p className="plan__oubli">Le Grand Oubli : toutes les salles se sont éteintes. Seul le Veilleur, dans votre main, brille encore. Il tire vers la dernière salle.</p>}
        <p><a href="/" onClick={(e) => { e.preventDefault(); navigate('/') }}>Aller au musée en 3D</a></p>
      </header>
      <section aria-labelledby="hall-h">
        <h2 id="hall-h">Le grand hall</h2>
        <ul>{hallCases.map((c) => <li key={c.id}><strong>{c.title}</strong> ({c.year}). {c.text}</li>)}</ul>
      </section>
      {[1, 2, 3].map((b) => (
        <section key={b} aria-labelledby={`b${b}`}>
          <h2 id={`b${b}`}>Branche {b}</h2>
          <ol className="plan__rooms">
            {ROOMS.filter((id) => rooms[id].branch === b).map((id) => {
              const r = rooms[id]
              const s = doorState(p, id, { jury })
              const enterable = s === 'open' || s === 'shell'
              return (
                <li key={id} className={`plan__room is-${s}`}>
                  <h3>{r.title} {r.label && <Label>{r.label}</Label>} {r.year && <Label>{r.year}</Label>}</h3>
                  <p>{stateLabel(s)}. {enterable ? r.subtitle : r.fragment || 'Encore dans l’oubli.'}</p>
                  {enterable ? (
                    <Button variant={open === id ? 'plain' : 'primary'} aria-expanded={open === id} onClick={() => {
                      if (shouldStartGrandOubli(useProgress.getState().p, id, { jury })) {
                        // the Grand Oubli, as text: every room is lost, only the object remains
                        useProgress.getState().grandOubli()
                        void speakAll(['oubli-1', 'oubli-2', 'oubli-3', 'oubli-4'])
                      }
                      setOpen(open === id ? null : id)
                    }}>
                      {open === id ? 'Fermer la salle' : 'Entrer'}
                    </Button>
                  ) : r.kind !== 'trial' ? <p className="plan__hint">{rooms[`salle-${r.branch}` as RoomId].title} pourrait réveiller ce souvenir.</p> : <p className="plan__hint">Il manque deux lumières.</p>}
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
      <HandItem />
      <VeilleurProof />
      <Quiz />
      <Carnet />
      <SettingsPanel />
      <Onboarding />
    </main>
  )
}
