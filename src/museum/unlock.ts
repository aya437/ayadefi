// The unlock moment: the crescent grows, a pulse leaves the room, the memory doors react. 6 s at most, skippable.
import type { TrialId } from '../core/progress'
import { sfx } from '../core/audio'
import { speak } from '../core/speak'
import { announce, useUi } from '../core/ui'
import { rooms } from '../content/rooms'
import { timing } from '../kit/tokens'

let skip: (() => void) | null = null

export function skipUnlock() {
  skip?.()
}

export async function playUnlock(id: TrialId) {
  const b = rooms[id].branch
  useUi.getState().set({ unlocking: id })
  sfx('chime')
  announce(`Souvenir réveillé. ${rooms[`passe-${b}`].title} est ouverte.`)
  const line = id === 'salle-1' ? 'unlock-1' : id === 'salle-2' ? 'unlock-2' : 's3-4'
  void speak(line)
  await new Promise<void>((resolve) => {
    const t = setTimeout(resolve, timing.unlockMax)
    skip = () => {
      clearTimeout(t)
      resolve()
    }
  })
  skip = null
  useUi.getState().set({ unlocking: null })
}
