// Interface layers of the museum: map card, search, minimap, refus, onboarding, notebook, settings.
import { useEffect, useMemo, useRef, useState } from 'react'
import { doorState, moonPhase, ROOMS, type Level, type RoomId } from '../core/progress'
import { navigate } from '../core/router'
import { speak } from '../core/speak'
import { useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { lines } from '../core/voices'
import { startHeartbeat, stopAll } from '../core/audio'
import { hallCases, rooms } from '../content/rooms'
import { Anchored, Button, Label, MemoryText, MoonProgress, Panel, Ticket, branchAccent, colors } from '../kit'
import { flyTo, nudge, useCam } from './CameraRig'
import { DOME, MAP_HOME, roomPosition } from './layout'
import { enterRoom } from './navigation'
import { stateLabel } from './MapScene'
import { useMapUi } from './mapUi'
import { Intro } from './Intro'
import { luneSays } from './Lune'
import { VeilleurBadge } from './StoryOverlays'
import { useStory } from './story'
import { bugs } from '../content/bugs'

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** The card shown when a place is selected on the map. */
export function MapCard() {
  const sel = useMapUi((s) => s.selected)
  const jury = useProgress((s) => s.jury)
  const p = useProgress((s) => s.p)
  if (!sel) return null
  if (sel === 'hall')
    return (
      <Panel title="Le grand hall" className="map-card" onClose={() => useMapUi.getState().select(null)} labelledBy="card-title">
        <p>Le cœur de la mémoire. Chaque souvenir sauvé lui rend un peu de lumière.</p>
        <ul className="map-card__cases">
          {hallCases.map((c) => (
            <li key={c.id}>
              <strong>{c.title}</strong> <Label>{c.year}</Label>
              <br />
              {c.text}
            </li>
          ))}
        </ul>
      </Panel>
    )
  const r = rooms[sel]
  const state = doorState(p, sel, { jury })
  const trialFor = r.kind === 'trial' ? null : rooms[`salle-${r.branch}` as RoomId]
  return (
    <Panel title={r.title} className="map-card" onClose={() => useMapUi.getState().select(null)} labelledBy="card-title">
      <p className="map-card__meta">
        {r.label && <Label tone={r.label === 'Réel' ? 'brass' : 'accent'}>{r.label}</Label>} {r.year && <Label>{r.year}</Label>}{' '}
        <span style={{ color: branchAccent[r.branch] }}>Branche {r.branch}</span> · {stateLabel(state)}
      </p>
      <p>{state === 'locked' || state === 'ajar' ? r.fragment || r.subtitle : r.subtitle}</p>
      {trialFor && (state === 'locked' || state === 'ajar') && (
        <p className="map-card__hint">
          {state === 'ajar' ? `Écoutez d’abord le souvenir d’avant 2026 de cette branche.` : `${trialFor.title} pourrait réveiller ce souvenir.`}
        </p>
      )}
      <div className="map-card__actions">
        <Button variant={state === 'open' ? 'primary' : 'plain'} onClick={() => enterRoom(sel)}>
          {state === 'open' || state === 'shell' ? 'Entrer' : 'Essayer d’entrer'}
        </Button>
      </div>
    </Panel>
  )
}

export function Search() {
  const [q, setQ] = useState('')
  const hits = useMemo(() => {
    const k = plain(q.trim())
    if (!k) return []
    return ROOMS.filter((id) => {
      const r = rooms[id]
      return plain(`${r.title} ${r.subtitle} ${r.year} ${r.keywords}`).includes(k)
    })
  }, [q])
  return (
    <div className="search">
      <label className="sr-only" htmlFor="search">Chercher un souvenir</label>
      <input id="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un souvenir" autoComplete="off"
        onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) { useMapUi.getState().select(hits[0]); setQ('') } }} />
      {q.trim() && (
        <div className="search__results" role="listbox" aria-label="Résultats">
          {hits.length ? hits.map((id) => (
            <button key={id} type="button" role="option" aria-selected="false" onClick={() => { useMapUi.getState().select(id); setQ('') }}>
              {rooms[id].title} <span>{rooms[id].year}</span>
            </button>
          )) : <p>Aucun souvenir trouvé.</p>}
        </div>
      )}
    </div>
  )
}

export function MapControls() {
  return (
    <div className="map-controls" role="group" aria-label="Se déplacer sur le plan">
      <Button aria-label="Zoomer" onClick={() => nudge({ zoom: 0.7 })}>+</Button>
      <Button aria-label="Dézoomer" onClick={() => nudge({ zoom: 1.4 })}>−</Button>
      <Button aria-label="Recentrer le plan" onClick={() => { useMapUi.getState().select(null); void flyTo(MAP_HOME) }}>⌂</Button>
    </div>
  )
}

/** Top-down mini map: rooms as dots, the view as a ring. Clickable. */
export function MiniMap() {
  const jury = useProgress((s) => s.jury)
  const p = useProgress((s) => s.p)
  const target = useCam((s) => s.goal.target)
  const S = 2.6
  const toXY = (x: number, z: number) => [60 + x * 1.5, 60 + z * 1.5]
  return (
    <svg className="minimap" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r={6.5 * 1.5} className="minimap__hall" />
      {ROOMS.map((id) => {
        const [x, , z] = roomPosition(id)
        const [cx, cy] = toXY(x, z)
        const s = doorState(p, id, { jury })
        return <circle key={id} cx={cx} cy={cy} r={S} className={`minimap__room is-${s}`} onClick={() => useMapUi.getState().select(id)} />
      })}
      <circle cx={toXY(target[0], target[2])[0]} cy={toXY(target[0], target[2])[1]} r="7" className="minimap__view" />
    </svg>
  )
}

/** Refus: the site tries to remember a room, then collapses. */
export function Refus() {
  const refus = useUi((s) => s.refus)
  const [pct, setPct] = useState(0)
  useEffect(() => {
    if (!refus) return
    const steps = refus.long ? [12, 38, 61, 74, 0] : [23, 0]
    const dur = refus.long ? 6000 : 2000
    const ids = steps.map((v, i) => setTimeout(() => setPct(v), (dur / steps.length) * i + 150))
    return () => ids.forEach(clearTimeout)
  }, [refus])
  if (!refus) return null
  const r = rooms[refus.room]
  const trial = r.kind !== 'trial' ? rooms[`salle-${r.branch}` as RoomId] : null
  return (
    <div className="refus" role="alert" aria-label={`${r.title} est encore dans l’oubli.`}>
      <div className="refus__points" aria-hidden="true">
        {Array.from({ length: 90 }, (_, i) => (
          <i key={i} style={{ ['--i' as string]: i, ['--x' as string]: `${50 + 34 * Math.cos(i * 0.7) * Math.sin(i * 0.13)}%`, ['--y' as string]: `${46 + 30 * Math.sin(i * 1.1) * Math.cos(i * 0.21)}%` }} />
        ))}
      </div>
      <p className="refus__line" aria-hidden="true">{pct ? `Souvenir retrouvé à ${pct} %...` : 'Souvenir perdu.'}</p>
      <p className="refus__fragment"><MemoryText text={r.fragment || r.subtitle} /></p>
      {trial && <p className="refus__hint">{trial.title} pourrait réveiller ce souvenir.</p>}
    </div>
  )
}

/** Safety warning, then the level choice with Lune's first words. */
export function Onboarding() {
  const warned = useSettings((s) => s.warned)
  const level = useProgress((s) => s.p.level)
  const reducedEffects = useSettings((s) => s.reducedEffects)
  const introDone = useProgress((s) => s.p.heard.includes('intro:done'))
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.querySelector<HTMLElement>('button')?.focus(), [warned, level, introDone])
  useEffect(() => {
    if (warned && introDone && !level) {
      const t = setTimeout(() => void speak('intro-5'), 2600)
      return () => clearTimeout(t)
    }
  }, [warned, introDone, level])
  if (warned && level) return null
  if (warned && !introDone) return <Intro onDone={() => undefined} />
  if (!warned)
    return (
      <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="warn-title" ref={ref}>
        <Panel className="onboard" title="Avant d’entrer" labelledBy="warn-title">
          <p>Ce musée oublie. L’image peut trembler, des lettres disparaître, la lumière baisser. Il n’y a ni flash rapide ni image choquante.</p>
          <label className="switch">
            <input type="checkbox" checked={reducedEffects} onChange={(e) => useSettings.getState().set({ reducedEffects: e.target.checked, reducedMotion: e.target.checked || useSettings.getState().reducedMotion })} />
            Réduire les effets
          </label>
          <label className="switch">
            <input type="checkbox" checked={useSettings.getState().sound} onChange={(e) => useSettings.getState().set({ sound: e.target.checked })} />
            Activer le son (voix, battements, portes)
          </label>
          <div className="onboard__actions">
            <Button variant="primary" onClick={() => { useSettings.getState().set({ warned: true }); if (useSettings.getState().sound) startHeartbeat() }}>
              Entrer dans le musée
            </Button>
            <Button variant="quiet" onClick={() => navigate('/plan')}>Version sans 3D</Button>
          </div>
        </Panel>
      </div>
    )
  const choose = (l: Level) => {
    useProgress.getState().setLevel(l)
    setTimeout(() => void speak('map-1').then(() => luneSays('arrival')), 400)
  }
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="level-title" ref={ref}>
      <Panel className="onboard" title="Quelle nuit voulez-vous ?" labelledBy="level-title">
        <div className="levels">
          {([
            ['facile', 'Une nuit douce', 'Épreuves indulgentes. Lune vous aide tôt. 3 questions, essais libres.'],
            ['moyen', 'Une vraie nuit', 'Épreuves normales. Un indice sur demande. 4 questions, une erreur permise.'],
            ['difficile', 'Une nuit blanche', 'Épreuves exigeantes. Aucun indice. 5 questions, sans erreur, minuteur possible.'],
          ] as const).map(([l, title, text]) => (
            <button key={l} type="button" className="level-ticket" onClick={() => choose(l)}>
              <span className="level-ticket__title">{title}</span>
              <span>{text}</span>
            </button>
          ))}
        </div>
        <p className="onboard__note">Vous pourrez baisser la difficulté à tout moment, sans rien perdre.</p>
      </Panel>
    </div>
  )
}

export function Carnet() {
  const open = useUi((s) => s.panel === 'carnet')
  const heard = useProgress((s) => s.p.heard)
  const register = useProgress((s) => s.p.register)
  const found = useProgress((s) => s.p.bugs)
  const oubli = useStory((s) => s.oubli)
  const [tab, setTab] = useState<'lignes' | 'cloche' | 'registre'>('lignes')
  if (!open) return null
  // during the Grand Oubli the notebook empties; the register of doubts is the last to go
  const shownLines = oubli ? heard.slice(0, Math.max(0, heard.length - (9 - oubli.lit.length) * 6)) : heard
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="carnet-title">
      <Panel title="Carnet" className="carnet" onClose={() => useUi.getState().set({ panel: null })} labelledBy="carnet-title">
        <div className="tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'lignes'} onClick={() => setTab('lignes')}>Entendu</button>
          <button type="button" role="tab" aria-selected={tab === 'cloche'} onClick={() => setTab('cloche')}>Quelque chose cloche ({found.length}/7)</button>
          <button type="button" role="tab" aria-selected={tab === 'registre'} onClick={() => setTab('registre')}>Registre du Veilleur</button>
        </div>
        {tab === 'lignes' && (
          <>
            {shownLines.filter((id) => lines[id]).length === 0 && <p>Rien encore.</p>}
            <ol className="carnet__lines">
              {shownLines.filter((id) => lines[id]).map((id) => (
                <li key={id}>
                  <Ticket>
                    <button type="button" className="carnet__replay" onClick={() => void speak(id)} aria-label={`Réécouter : ${lines[id].text}`}>Réécouter</button>
                    <span className="carnet__text">{lines[id].text}</span>
                  </Ticket>
                </li>
              ))}
            </ol>
          </>
        )}
        {tab === 'cloche' && (
          <>
            <p>Sept détails de ce musée ne collent pas. Cochez ceux que vous avez remarqués. Lune ne vous dira pas pourquoi. Pas encore.</p>
            <ul className="bugs">
              {bugs.map((b) => {
                const ok = found.includes(b.id)
                return (
                  <li key={b.id} className={ok ? 'is-found' : ''}>
                    <label className="switch">
                      <input type="checkbox" checked={ok} onChange={() => useProgress.getState().toggleBug(b.id)} />
                      <strong>{b.title}</strong>
                    </label>
                    <p>{ok ? b.found : `Indice : ${b.hint}`}</p>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        {tab === 'registre' && (register.length === 0 ? <p>Aucune décision pour l’instant.</p> : (
          <ul>{register.map((d, i) => <li key={i}>{new Date(d.at).toLocaleTimeString('fr-FR')} · {d.caseId} · {d.choice === 'corriger' ? 'correction acceptée' : 'doute gardé'} : « {d.reason} »</li>)}</ul>
        ))}
      </Panel>
    </div>
  )
}

export function SettingsPanel() {
  const open = useUi((s) => s.panel === 'settings')
  const s = useSettings()
  const level = useProgress((x) => x.p.level)
  if (!open) return null
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <Panel title="Réglages" className="settings" onClose={() => useUi.getState().set({ panel: null })} labelledBy="settings-title">
        <label className="switch"><input type="checkbox" checked={s.sound} onChange={(e) => { s.set({ sound: e.target.checked }); if (e.target.checked) startHeartbeat(); else stopAll() }} /> Son</label>
        <label className="switch"><input type="checkbox" checked={s.reducedMotion} onChange={(e) => s.set({ reducedMotion: e.target.checked })} /> Réduire les mouvements</label>
        <label className="switch"><input type="checkbox" checked={s.reducedEffects} onChange={(e) => s.set({ reducedEffects: e.target.checked })} /> Réduire les effets</label>
        <label className="switch"><input type="checkbox" checked={s.timer} onChange={(e) => s.set({ timer: e.target.checked })} /> Minuteur (nuit blanche)</label>
        <label className="field">Qualité
          <select value={s.quality} onChange={(e) => s.set({ quality: e.target.value as typeof s.quality })}>
            <option value="auto">Automatique</option><option value="low">Basse</option><option value="medium">Moyenne</option><option value="high">Haute</option>
          </select>
        </label>
        <label className="field">Taille du texte
          <select value={s.textSize} onChange={(e) => s.set({ textSize: Number(e.target.value) as typeof s.textSize })}>
            <option value={1}>100 %</option><option value={1.25}>125 %</option><option value={1.5}>150 %</option><option value={2}>200 %</option>
          </select>
        </label>
        {level && level !== 'facile' && (
          <label className="field">Baisser la difficulté
            <select value={level} onChange={(e) => useProgress.getState().setLevel(e.target.value as Level)}>
              {(['facile', 'moyen', 'difficile'] as Level[]).slice(0, ['facile', 'moyen', 'difficile'].indexOf(level) + 1).map((l) => (
                <option key={l} value={l}>{l === 'facile' ? 'Une nuit douce' : l === 'moyen' ? 'Une vraie nuit' : 'Une nuit blanche'}</option>
              ))}
            </select>
          </label>
        )}
        <h3>Lune</h3>
        <label className="switch"><input type="checkbox" checked={s.mascot.reduced} onChange={(e) => s.setMascot({ reduced: e.target.checked })} /> Réduire Lune</label>
        <label className="switch"><input type="checkbox" checked={s.mascot.silent} onChange={(e) => s.setMascot({ silent: e.target.checked })} /> Faire taire Lune</label>
        <label className="field">Discrète ↔ bavarde
          <input type="range" min={0} max={1} step={0.25} value={s.mascot.chatter} onChange={(e) => s.setMascot({ chatter: Number(e.target.value) })} />
        </label>
        <label className="switch"><input type="checkbox" checked={s.mascot.clippy} onChange={(e) => s.setMascot({ clippy: e.target.checked })} /> Mode Clippy (volontairement insistant)</label>
        <h3>Progression</h3>
        <Button onClick={() => { if (confirm('Recommencer depuis le début ? Toute la progression sera effacée.')) { useProgress.getState().restart(); navigate('/') } }}>Recommencer</Button>
      </Panel>
    </div>
  )
}

/** Top bar: moon progress, notebook, settings. These never glitch. */
export function TopBar() {
  const real = useProgress((s) => moonPhase(s.p))
  const oubli = useStory((s) => s.oubli)
  const phase = oubli ? (oubli.lit.length / 9) * real : real
  const offline = useUi((s) => s.offlineAI)
  return (
    <div className="topbar no-glitch">
      <MoonProgress phase={phase} label={`La lune est pleine à ${Math.round(phase * 100)} %`} />
      <VeilleurBadge />
      {offline && <span className="offline-label">mode hors ligne</span>}
      <Button variant="quiet" onClick={() => useUi.getState().set({ panel: 'carnet' })}>Carnet</Button>
      <Button variant="quiet" onClick={() => useUi.getState().set({ panel: 'settings' })}>Réglages</Button>
    </div>
  )
}


/** Real buttons pinned over the 3D map. */
export function MapPins() {
  const jury = useProgress((s) => s.jury)
  const p = useProgress((s) => s.p)
  const selected = useMapUi((s) => s.selected)
  if (selected === 'hall') return null
  return (
    <div className="pins" aria-label="Salles du musée">
      <Anchored id="pin-hall" position={[0, DOME.height + 1.6, 0]}>
        <button type="button" className="map-pin map-pin--hall" onClick={() => useMapUi.getState().select('hall')}>
          <span className="map-pin__dot" style={{ background: colors.amber }} />
          <span className="map-pin__text">Le grand hall</span>
        </button>
      </Anchored>
      {ROOMS.map((id) => {
        const r = rooms[id]
        const s = doorState(p, id, { jury })
        const [x, , z] = roomPosition(id)
        return (
          <Anchored key={id} id={`pin-${id}`} position={[x, 6.2, z]}>
            <button
              type="button"
              className={`map-pin map-pin--${s}${selected === id ? ' is-selected' : ''}`}
              onClick={() => useMapUi.getState().select(id)}
              aria-label={`${r.title}${r.year ? `, ${r.year}` : ''}. ${stateLabel(s)}`}
            >
              <span className="map-pin__dot" style={{ background: s === 'open' ? colors.amber : branchAccent[r.branch] }} />
              <span className="map-pin__text">{r.title}</span>
            </button>
          </Anchored>
        )
      })}
    </div>
  )
}
