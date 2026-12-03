// The room contract, frozen as v1. See docs/CONTRACT.md. Never break it; only add optional things.
import type React from 'react'
import { createContext, useContext, useMemo } from 'react'
import { askAI } from './ai'
import { navigate } from './router'
import { say, speak } from './speak'
import { useProgress, useSettings } from './store'
import { useUi } from './ui'
import { glitch } from '../kit/glitch'
import type { Level, TrialId } from './progress'

export interface RoomSettings {
  reducedMotion: boolean
  sound: boolean
  timer: boolean
  quality: 'low' | 'medium' | 'high'
}

export interface RoomContext {
  roomId: TrialId
  /** read only: 0 until the trial and its quiz are passed */
  unlock: 0 | 1
  level: Level
  settings: RoomSettings
  /** trial finished: the core opens the quiz, then sets 0 to 1. Calling it twice changes nothing. */
  complete(): void
  /** a recorded line from voices.json */
  speak(id: string): Promise<void>
  /** an extra line, as text only */
  say(text: string, speaker?: string): Promise<void>
  /** the shared memory effects */
  glitch(scene: 'trace' | 'alerte'): void
  /** checked answer from the AI service, with a scripted fallback (never throws for valid input) */
  askAI<T>(task: 'croupier' | 'inspecteur', input: unknown): Promise<T>
  /** back to the map */
  exit(): void
}

export const RoomCtx = createContext<RoomContext | null>(null)

export function useRoom(): RoomContext {
  const c = useContext(RoomCtx)
  if (!c) throw new Error('useRoom() must be used inside a trial room')
  return c
}

/** Built by the museum for each trial room. */
export function useRoomContext(roomId: TrialId, opts: { dev?: boolean } = {}): RoomContext {
  const unlock = useProgress((s) => s.p.values[roomId])
  const level = useProgress((s) => s.p.level ?? 'moyen')
  const reducedMotion = useSettings((s) => s.reducedMotion)
  const sound = useSettings((s) => s.sound)
  const timer = useSettings((s) => s.timer)
  const quality = useSettings((s) => s.quality)
  return useMemo<RoomContext>(
    () => ({
      roomId,
      unlock,
      level,
      settings: { reducedMotion, sound, timer, quality: quality === 'auto' ? 'medium' : quality },
      complete: () => {
        if (useProgress.getState().p.values[roomId] === 1 && !opts.dev) return
        if (useUi.getState().quizFor) return
        useUi.getState().set({ quizFor: roomId })
      },
      speak: (id) => speak(id),
      say: (text, speaker) => say(text, speaker),
      glitch: (scene) => void glitch(scene),
      askAI: <T,>(task: 'croupier' | 'inspecteur', input: unknown) => askAI<T>(task, input),
      exit: () => navigate(opts.dev ? `/dev/salle/${roomId.slice(-1)}` : '/'),
    }),
    [roomId, unlock, level, reducedMotion, sound, timer, quality, opts.dev],
  )
}

// ---------- what a team folder exports (index.ts) ----------

export interface RoomConfig {
  roomId: TrialId
  /** accent colour name from kit tokens */
  accent: 'coral' | 'sea' | 'violet'
  /** camera when entering: position and look-at point, in room coordinates */
  spawn: { position: [number, number, number]; target: [number, number, number] }
  /** free settings per level, read by the team's own Project */
  levels: Record<Level, Record<string, number | boolean | string>>
  /** tutorial, 20 seconds at most: up to 3 short steps */
  tutorial: string[]
  /** recorded lines to preload when the visitor approaches */
  voices: string[]
}

export interface ProjectProps {
  ctx: RoomContext
}

export interface TrialRoomModule {
  config: RoomConfig
  /** 3D set inside TrialRoom (furnished, lit) */
  Scene: React.ComponentType<ProjectProps>
  /** the team's project, an HTML layer over the 3D stage */
  Project: React.ComponentType<ProjectProps>
  quiz: import('./quiz').RoomQuiz
}
