import data from '../content/voices.json'

export interface VoiceLine {
  id: string
  voice: keyof typeof data.voices
  trigger: string
  direction: string
  text: string
}

export const voiceNames: Record<string, string> = Object.fromEntries(
  Object.entries(data.voices).map(([k, v]) => [k, v.name]),
)

export const lines: Record<string, VoiceLine> = Object.fromEntries(
  (data.lines as VoiceLine[]).map((l) => [l.id, l]),
)

export const lineIds = Object.keys(lines)

export type VoiceEffect = 'lune' | 'witness' | 'guide' | 'lost'

/** Live Web Audio treatment for a line. Recordings are clean; effects are added here. */
export function effectOf(id: string): VoiceEffect {
  const l = lines[id]
  if (!l) return 'lune'
  if (id.startsWith('no-') || id === 'oubli-2' || id === 'oubli-3') return 'lost'
  if (l.voice === 'lune') return 'lune'
  if (l.voice === 'audioguide') return 'guide'
  return 'witness'
}

/** Comfortable reading time when there is no audio. */
export const readingMs = (text: string) => Math.max(2200, Math.min(9000, 900 + text.length * 55))
