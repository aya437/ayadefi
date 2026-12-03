// Going into rooms: open doors, the refus scene for locked ones, the Grand Oubli for the last one.
import { doorState, shouldStartGrandOubli, type RoomId } from '../core/progress'
import { navigate, roomPath } from '../core/router'
import { speak } from '../core/speak'
import { useProgress } from '../core/store'
import { announce, useUi } from '../core/ui'
import { rooms } from '../content/rooms'
import { timing } from '../kit/tokens'
import { playGlitch } from '../kit/glitch'
import { sfx } from '../core/audio'
import { playGrandOubli } from './story'

/** The state of a door, in words. */
export const stateLabel = (s: string) =>
  s === 'open' ? 'Ouverte' : s === 'ajar' ? 'Entrouverte, de la lumière passe dessous' : s === 'shell' ? 'Vide' : 'Dans l’oubli'

export function enterRoom(id: RoomId) {
  const { p, jury } = useProgress.getState()
  const state = doorState(p, id, { jury })
  if (state === 'locked' || state === 'ajar') return void refuse(id)
  if (shouldStartGrandOubli(p, id, { jury })) {
    return void playGrandOubli()
  }
  sfx('door')
  navigate(roomPath(id))
}

let refusing = false

/** The refus scene: the site tries to remember the room, almost succeeds, then collapses. Never a "locked" message. */
export async function refuse(id: RoomId) {
  if (refusing) return
  refusing = true
  const { p } = useProgress.getState()
  const long = !p.refused.includes(id)
  const ms = long ? timing.refusFirst : timing.refusAgain
  const room = rooms[id]
  useUi.getState().set({ refus: { room: id, long, startedAt: performance.now() } })
  announce(`${room.title} est encore dans l’oubli.`)
  const line = long ? room.refusLine : 'no-again'
  if (line) void speak(line)
  await playGlitch('refus', ms, long ? 0.75 : 0.5)
  useUi.getState().set({ refus: null })
  useProgress.getState().markRefused(id)
  if (location.pathname !== '/') navigate('/', { replace: true })
  refusing = false
  await speak('no-out')
}
