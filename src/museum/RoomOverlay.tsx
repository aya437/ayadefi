// The HTML layer of a room: the team project, the tutorial, the memory story, the way out.
import { useEffect, useRef, useState } from 'react'
import { kindOf, type MemoryId, type RoomId, type TrialId } from '../core/progress'
import type { RoomContext, TrialRoomModule } from '../core/roomContext'
import { navigate } from '../core/router'
import { speakAll, preloadVoices } from '../core/speak'
import { useProgress } from '../core/store'
import { announce } from '../core/ui'
import { rooms, type Cartel, type MemoryRoom as MemoryRoomContent } from '../content/rooms'
import { Button, Label, MemoryText as MemoryTextFx, Panel } from '../kit'
import { RoomBoundary, ROOM_LIMITS, viewpoints } from './RoomScene'
import { flyTo } from './CameraRig'
import { Anchored } from '../kit'
import { Finale } from './Finale'

/** Floor arrows: walk between the viewpoints of a room. */
export function FloorArrows() {
  return (
    <div className="pins">
      {viewpoints.map((v, i) => (
        <Anchored key={v.label} id={`arrow-${i}`} position={[v.goal.target[0], 0.05, v.goal.target[2] + (i === 0 ? 2.6 : 1.2)]}>
          <button type="button" className="floor-arrow" onClick={() => void flyTo(v.goal, ROOM_LIMITS)} aria-label={`Aller vers ${v.label.toLowerCase()}`}>
            <svg viewBox="0 0 64 34" aria-hidden="true"><path d="M32 3 61 24 50 31 32 18 14 31 3 24Z" /></svg>
          </button>
        </Anchored>
      ))}
    </div>
  )
}

export function BackToMap({ dev }: { dev?: boolean }) {
  return (
    <Button className="back-to-map no-glitch" onClick={() => navigate(dev ? '/dev' : '/')}>
      ← Retour au plan
    </Button>
  )
}

function Tutorial({ steps, onClose }: { steps: string[]; onClose: () => void }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    // 20 seconds at most: each step stays 6 s, then the tutorial closes itself
    const t = setTimeout(() => (i + 1 < steps.length ? setI(i + 1) : onClose()), 6000)
    return () => clearTimeout(t)
  }, [i, steps.length, onClose])
  return (
    <Panel title="Comment jouer" className="tutorial" onClose={onClose}>
      <p aria-live="polite">{steps[i]}</p>
      <p className="tutorial__dots" aria-hidden="true">{steps.map((_, k) => (k === i ? '●' : '○')).join(' ')}</p>
      <Button onClick={() => (i + 1 < steps.length ? setI(i + 1) : onClose())}>{i + 1 < steps.length ? 'Suivant' : 'Compris'}</Button>
    </Panel>
  )
}

export function TrialOverlay({ id, mod, error, ctx, dev }: { id: TrialId; mod: TrialRoomModule | null; error: boolean; ctx: RoomContext; dev?: boolean }) {
  const [tuto, setTuto] = useState(false)
  const room = rooms[id]
  useEffect(() => {
    if (!mod) return
    preloadVoices(mod.config.voices)
    announce(`Vous entrez dans ${room.title}.`)
    void speakAll(room.lines).then(() => {
      if (!useProgress.getState().p.heard.includes(`tuto:${id}`)) setTuto(true)
    })
  }, [mod, id, room])
  const closeTuto = () => {
    setTuto(false)
    useProgress.getState().hear(`tuto:${id}`)
  }
  const Project = mod?.Project
  const restoration = (
    <Panel title="Salle en restauration" className="room-project">
      <p>Cette salle est en cours de restauration. Revenez un peu plus tard.</p>
      <BackToMap dev={dev} />
    </Panel>
  )
  return (
    <div className="room-overlay">
      <header className="room-title no-glitch">
        <MemoryTextFx as="h1" text={room.title} />
        <p>{room.subtitle}</p>
        {ctx.unlock === 1 && <Label tone="amber">Épreuve réussie</Label>}
      </header>
      <BackToMap dev={dev} />
      <FloorArrows />
      <Button className="help-btn no-glitch" aria-label="Revoir le tutoriel" onClick={() => setTuto(true)}>?</Button>
      {tuto && mod && <Tutorial steps={mod.config.tutorial} onClose={closeTuto} />}
      <div className="room-stage">
        {error ? restoration : Project ? (
          <RoomBoundary resetKey={id} fallback={restoration}>
            <Project ctx={ctx} />
          </RoomBoundary>
        ) : <p className="loading">Chargement de la salle…</p>}
      </div>
    </div>
  )
}

function CartelBlock({ c }: { c: Cartel }) {
  return (
    <article className="cartel" aria-labelledby={`cartel-${c.id}`}>
      <h3 id={`cartel-${c.id}`}>{c.title}</h3>
      <p className="cartel__who">{c.who}, {c.year}</p>
      <p>{c.text}</p>
      <p className="cartel__mark">{c.mark}{c.source && <> · <a href={c.source.url} target="_blank" rel="noreferrer">{c.source.title}</a></>}</p>
    </article>
  )
}

/** Content of a memory room as text: the past, the brass line « 2026 », then 2046. Also used by /plan. */
export function MemoryText({ room }: { room: MemoryRoomContent }) {
  return (
    <>
      <p className="memory-panel__meta">{room.wing} · {room.year}</p>
      <p className="memory-panel__line">{room.subtitle}</p>
      <p><strong>{room.interaction.title}.</strong> {room.interaction.text}</p>
      <section aria-label="Archives, 2006 à 2026">{room.archives.map((c) => <CartelBlock key={c.id} c={c} />)}</section>
      <p className="threshold" role="separator" aria-label="Seuil de 2026">2026</p>
      <section aria-label="Souvenirs de 2046">{room.futur.map((c) => <CartelBlock key={c.id} c={c} />)}</section>
      {room.sources.length > 0 && (
        <p className="memory-panel__sources">
          Sources :{' '}
          {room.sources.map((s, i) => (
            <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>
          ))}
        </p>
      )}
    </>
  )
}

export function MemoryOverlay({ id }: { id: MemoryId }) {
  const room = rooms[id] as MemoryRoomContent
  const finale = useProgress((s) => s.p.finale)
  const [playing, setPlaying] = useState(false)
  const started = useRef(false)
  const kind = kindOf(id)

  const listen = async () => {
    setPlaying(true)
    await speakAll(room.lines)
    setPlaying(false)
  }

  useEffect(() => {
    preloadVoices(room.lines)
    announce(`Vous entrez dans ${room.title}.`)
    if (started.current || useProgress.getState().p.finale !== 'none') return
    started.current = true
    const before = useProgress.getState().p
    useProgress.getState().visit(id)
    if (kind === 'passe' && !before.visited.includes(id) && before.values[`salle-${room.branch}` as TrialId] === 1)
      announce(`${rooms[`futur-${room.branch}` as RoomId].title} s’ouvre.`)
    void listen()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (finale !== 'none' && id === 'futur-3') return <Finale />
  if (finale === 'forgotten')
    return (
      <div className="room-overlay">
        <BackToMap />
        <Panel title="Une salle vide" className="memory-panel"><p>Les murs sont gris. Il n’y a rien ici. L’ampoule, dans votre poche, tire doucement vers la dernière porte.</p></Panel>
      </div>
    )

  return (
    <div className="room-overlay">
      <BackToMap />
      <FloorArrows />
      <Panel className="memory-panel" title={<MemoryTextFx text={room.title} />}>
        <MemoryText room={room} />
        <div className="memory-panel__actions">
          <Button onClick={() => void listen()} disabled={playing}>{playing ? 'Selma parle…' : 'Réécouter Selma'}</Button>
        </div>
      </Panel>
    </div>
  )
}

export const isTrial = (id: RoomId): id is TrialId => kindOf(id) === 'trial'
