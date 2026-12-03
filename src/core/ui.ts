// Transient interface state (not saved).
import { create } from 'zustand'
import type { RoomId, TrialId } from './progress'

export interface Subtitle {
  key: number
  id: string | null
  speaker: string
  text: string
  /** broken lines lose letters (visual only, screen readers get the real text) */
  broken: boolean
}

export type GlitchScene = 'trace' | 'refus' | 'alerte' | 'grand-oubli'

interface UiStore {
  subtitle: Subtitle | null
  quizFor: TrialId | null
  refus: { room: RoomId; long: boolean; startedAt: number } | null
  glitch: { scene: GlitchScene; intensity: number } | null
  panel: null | 'carnet' | 'settings' | 'search'
  announce: string
  toast: string | null
  /** offline AI label */
  offlineAI: boolean
  /** unlock sequence currently playing */
  unlocking: TrialId | null
  lastActivity: number
  /** the visitor walked through the door of the museum (this visit); '/' then shows the hall */
  entered: boolean
  /** measured render quality for the 'auto' setting */
  autoQuality: 'low' | 'medium' | 'high'
  set(patch: Partial<Omit<UiStore, 'set'>>): void
}

export const useUi = create<UiStore>((set) => ({
  subtitle: null,
  quizFor: null,
  refus: null,
  glitch: null,
  panel: null,
  announce: '',
  toast: null,
  offlineAI: false,
  unlocking: null,
  lastActivity: Date.now(),
  autoQuality: 'medium',
  entered: typeof location !== 'undefined' && new URLSearchParams(location.search).get('entered') === '1',
  set: (patch) => set(patch),
}))

/** Screen-reader announcement through the single live region. */
export function announce(text: string) {
  useUi.getState().set({ announce: '' })
  setTimeout(() => useUi.getState().set({ announce: text }), 30)
}
