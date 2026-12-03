// The room contract v1 (plus additions marked « v1.1 »). See docs/CONTRACT.md. Never break it; only add optional things.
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
  /** read only: 0 until the trial is passed */
  unlock: 0 | 1
  level: Level
  settings: RoomSettings
  /**
   * Trial finished: the core sets 0 to 1 and plays the unlock (after the optional quiz, if the room turned it on).
   * Calling it twice changes nothing. v1.1: an optional result the core may show (score, one short note).
   */
  complete(result?: TrialResult): void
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

/** v1.1 */
export interface TrialResult {
  score?: number
  /** one short French sentence, max 140 characters */
  note?: string
}

export const RoomCtx = createContext<RoomContext | null>(null)

export function useRoom(): RoomContext {
  const c = useContext(RoomCtx)
  if (!c) throw new Error('useRoom() must be used inside a trial room')
  return c
}

/** Built by the museum for each trial room. */
export interface RoomContextOptions {
  dev?: boolean
  /** what the museum does when the trial is finished (unlock, quiz, story) */
  onComplete?: (roomId: TrialId, result: TrialResult | undefined, dev: boolean) => void
}

export function useRoomContext(roomId: TrialId, opts: RoomContextOptions = {}): RoomContext {
  const { dev, onComplete } = opts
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
      complete: (result) => {
        if (useProgress.getState().p.values[roomId] === 1 && !dev) return
        if (useUi.getState().quizFor) return
        const clean = result && {
          score: typeof result.score === 'number' && Number.isFinite(result.score) ? result.score : undefined,
          note: typeof result.note === 'string' ? result.note.slice(0, 140) : undefined,
        }
        if (onComplete) onComplete(roomId, clean, !!dev)
        else useProgress.getState().setTrialDone(roomId)
      },
      speak: (id) => speak(id),
      say: (text, speaker) => say(text, speaker),
      glitch: (scene) => void glitch(scene),
      askAI: <T,>(task: 'croupier' | 'inspecteur', input: unknown) => askAI<T>(task, input),
      exit: () => navigate(dev ? `/dev/salle/${roomId.slice(-1)}` : '/'),
    }),
    [roomId, unlock, level, reducedMotion, sound, timer, quality, dev, onComplete],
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
  /** v1.1: where the project lives in the set, and the part of the screen it may use */
  stage?: RoomStage
  /** v1.1: play the final quiz after complete(). Off by default: the trial itself is the test. */
  quiz?: boolean
}

/** v1.1: the empty stage the museum builds for the team (prompt 06). */
export interface RoomStage {
  /** the surface of the set the project is shown on */
  surface: 'table' | 'desk' | 'wall'
  /** screen insets the project's HTML must stay inside, as fractions of the viewport (0..1) */
  safeArea: { top: number; right: number; bottom: number; left: number }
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
  /** v1.1: optional, only played when config.quiz is true */
  quiz?: import('./quiz').RoomQuiz
}
