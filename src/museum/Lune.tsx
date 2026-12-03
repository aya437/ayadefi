// Lune, the mascot: a small living crescent made only of light and angle. It knows the context,
// helps for real (it can fly you to the room you need) and knows how to keep quiet.
import { useEffect, useState } from 'react'
import { create } from 'zustand'
import { doorState, type Progress, type RoomId } from '../core/progress'
import { navigate } from '../core/router'
import { useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { rooms } from '../content/rooms'
import { Button, MoonIcon } from '../kit'
import { useMapUi } from './mapUi'

export type Mood = 'calm' | 'happy' | 'sad' | 'worried' | 'sleepy' | 'lost'

interface Bubble {
  text: string
  /** small talk can be silenced; help is offered only when the slider allows it */
  kind: 'help' | 'talk'
  go?: RoomId
}

interface LuneStore {
  mood: Mood
  bubble: Bubble | null
  set(p: Partial<Omit<LuneStore, 'set'>>): void
}
export const useLune = create<LuneStore>((set) => ({ mood: 'calm', bubble: null, set: (p) => set(p) }))

/** The room the visitor needs next. */
export function nextGoal(p: Progress): RoomId {
  if (p.finale === 'forgotten') return 'futur-3'
  for (const b of [1, 2, 3] as const) {
    if (p.values[`salle-${b}`] === 1 && !p.collected[b]) return `passe-${b}`
    if (p.collected[b] && !p.visitedFuture[b] && b !== 3) return `futur-${b}`
  }
  if (p.values['salle-1'] === 0) return 'salle-1'
  if (p.values['salle-2'] === 0) return 'salle-2'
  if (p.values['salle-3'] === 0) return 'salle-3'
  return 'futur-3'
}

/** Events from the museum. Lune decides whether to speak, according to the settings. */
export function luneSays(kind: 'arrival' | 'refused' | 'failed' | 'success' | 'idle', room?: RoomId) {
  const s = useSettings.getState().mascot
  const p = useProgress.getState().p
  const goal = nextGoal(p)
  const set = useLune.getState().set
  const moods: Record<typeof kind, Mood> = { arrival: 'calm', refused: 'sad', failed: 'worried', success: 'happy', idle: 'sleepy' }
  set({ mood: moods[kind] })
  setTimeout(() => useLune.getState().mood === moods[kind] && set({ mood: p.finale === 'forgotten' ? 'lost' : 'calm' }), 6000)
  if (s.silent) return
  const chatty = Math.random() < 0.25 + s.chatter * 0.75
  let bubble: Bubble | null = null
  if (kind === 'arrival') bubble = { kind: 'help', text: `Pour commencer, ${rooms[goal].title} vous attend.`, go: goal }
  if (kind === 'refused' && room) {
    const r = rooms[room]
    const key = r.kind === 'trial' ? null : rooms[`salle-${r.branch}` as RoomId]
    bubble = { kind: 'help', text: key ? `Cette salle dort encore. ${key.title} peut la réveiller.` : 'Il manque deux lumières. Finissez d’abord les deux autres croissants.', go: key ? key.id : goal }
  }
  if (kind === 'failed') bubble = { kind: 'help', text: 'Respirez. Les questions changent d’ordre à chaque essai.' }
  if (kind === 'success' && chatty) bubble = { kind: 'talk', text: 'Une lumière de plus. Je ne m’en lasse pas.' }
  if (kind === 'idle') bubble = { kind: 'help', text: `Je peux vous emmener vers « ${rooms[goal].title} ».`, go: goal }
  if (bubble && (bubble.kind === 'help' || chatty)) set({ bubble })
}

function goTo(id: RoomId) {
  useLune.getState().set({ bubble: null })
  if (location.pathname !== '/') navigate('/')
  setTimeout(() => useMapUi.getState().select(id), 60)
}

export function LuneMascot() {
  const { mood, bubble, set } = useLune()
  const mascot = useSettings((s) => s.mascot)
  const finale = useProgress((s) => s.p.finale)
  const p = useProgress((s) => s.p)
  const subtitle = useUi((s) => s.subtitle)
  const [menu, setMenu] = useState(false)

  // inactivity: offer help once in a while (depends on the slider)
  useEffect(() => {
    const id = setInterval(() => {
      const idle = Date.now() - useUi.getState().lastActivity
      if (idle > 45000 && !useLune.getState().bubble && Math.random() < useSettings.getState().mascot.chatter) luneSays('idle')
    }, 15000)
    return () => clearInterval(id)
  }, [])

  // mode Clippy: deliberately insistent
  useEffect(() => {
    if (!mascot.clippy || mascot.silent) return
    const id = setInterval(() => set({ bubble: { kind: 'talk', text: 'On dirait que vous visitez un musée. Voulez-vous de l’aide pour visiter un musée ?', go: nextGoal(useProgress.getState().p) }, mood: 'happy' }), 20000)
    return () => clearInterval(id)
  }, [mascot.clippy, mascot.silent, set])

  // bubbles disappear on their own
  useEffect(() => {
    if (!bubble) return
    const t = setTimeout(() => set({ bubble: null }), mascot.clippy ? 12000 : 9000)
    return () => clearTimeout(t)
  }, [bubble, set, mascot.clippy])

  const speaking = !!subtitle && (subtitle.speaker === 'Lune')
  const effMood: Mood = finale === 'forgotten' ? 'lost' : mood
  const goal = nextGoal(p)
  const state = doorState(p, goal)
  return (
    <div className={`lune no-glitch lune--${effMood}${mascot.reduced ? ' is-reduced' : ''}${speaking ? ' is-speaking' : ''}`}>
      {bubble && !menu && (
        <div className="lune__bubble" role="status">
          <p>{bubble.text}</p>
          <div className="lune__actions">
            {bubble.go && <Button variant="primary" onClick={() => goTo(bubble.go!)}>M’y emmener</Button>}
            <Button variant="quiet" onClick={() => set({ bubble: null })}>Merci</Button>
          </div>
        </div>
      )}
      {menu && (
        <div className="lune__bubble" role="menu" aria-label="Aide de Lune">
          <p>{state === 'open' ? `Prochaine étape : ${rooms[goal].title}.` : `Prochaine étape : ${rooms[goal].title}. Elle dort encore.`}</p>
          <div className="lune__actions">
            <Button role="menuitem" variant="primary" onClick={() => { setMenu(false); goTo(goal) }}>M’y emmener</Button>
            <Button role="menuitem" onClick={() => { setMenu(false); useUi.getState().set({ panel: 'carnet' }) }}>Ouvrir le carnet</Button>
            <Button role="menuitem" onClick={() => { setMenu(false); useUi.getState().set({ panel: 'settings' }) }}>Régler Lune</Button>
            <Button role="menuitem" variant="quiet" onClick={() => setMenu(false)}>Fermer</Button>
          </div>
        </div>
      )}
      <button type="button" className="lune__body" aria-expanded={menu} aria-label="Lune, votre guide. Demander de l’aide" onClick={() => setMenu((m) => !m)}>
        <MoonIcon phase={0.2} size={mascot.reduced ? 30 : 46} />
      </button>
    </div>
  )
}
