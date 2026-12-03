// The unlock moment: the crescent grows, a pulse leaves the room and runs along the branch,
// the memory doors react. 6 s at most, skippable.
import type { TrialId } from '../core/progress'
import { sfx } from '../core/audio'
import { speak } from '../core/speak'
import { announce, useUi } from '../core/ui'
import { rooms } from '../content/rooms'
import { playUnlockOnMap } from './story'
import { luneSays } from './Lune'

export async function playUnlock(id: TrialId) {
  const b = rooms[id].branch
  useUi.getState().set({ unlocking: id })
  sfx('chime')
  announce(`Souvenir réveillé. ${rooms[`passe-${b}`].title} est ouverte.`)
  const line = id === 'salle-1' ? 'unlock-1' : id === 'salle-2' ? 'unlock-2' : 's3-4'
  void speak(line).then(() => (id === 'salle-3' ? speak('s3-5') : undefined))
  if (location.pathname.startsWith('/plan') || location.pathname.startsWith('/dev')) await new Promise((r) => setTimeout(r, 1500))
  else await playUnlockOnMap(id)
  useUi.getState().set({ unlocking: null })
  luneSays('success')
}
