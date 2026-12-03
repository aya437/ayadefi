// The end of a trial: optional quiz, then the unlock moment (a door opens in the hall, the pulse runs
// along the wing). Trial 3 also gives the lamp. 6 s at most, skippable.
import type { TrialId } from '../core/progress'
import type { TrialResult } from '../core/roomContext'
import { sfx } from '../core/audio'
import { speak } from '../core/speak'
import { useProgress } from '../core/store'
import { announce, useUi } from '../core/ui'
import { rooms } from '../content/rooms'
import { playUnlockOnMap } from './story'
import { loadTrial } from './RoomScene'

/** Passed to every room context as onComplete. */
export async function finishTrial(id: TrialId, result: TrialResult | undefined, dev: boolean) {
  if (result?.note) announce(result.note)
  const mod = await loadTrial(id).catch(() => null)
  if (mod?.config.quiz && mod.quiz) {
    useUi.getState().set({ quizFor: id })
    return
  }
  if (dev) {
    useProgress.getState().setTrialDone(id)
    return
  }
  passTrial(id)
}

/** The only path from 0 to 1 in the museum (the quiz ends here too). */
export function passTrial(id: TrialId) {
  if (useProgress.getState().p.values[id] === 1) return
  useProgress.getState().setTrialDone(id)
  void playUnlock(id)
}

export async function playUnlock(id: TrialId) {
  const b = rooms[id].branch
  useUi.getState().set({ unlocking: id })
  sfx('chime')
  announce(`Une porte s’ouvre : ${rooms[`passe-${b}`].title}.`)
  if (id === 'salle-3') await speak('s3-lamp')
  void speak(id === 'salle-1' ? 's1-win' : id === 'salle-2' ? 'unlock-1' : 'unlock-1')
  if (location.pathname.startsWith('/plan') || location.pathname.startsWith('/dev')) await new Promise((r) => setTimeout(r, 1500))
  else await playUnlockOnMap(id)
  useUi.getState().set({ unlocking: null })
}
