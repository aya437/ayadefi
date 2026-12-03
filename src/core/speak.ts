// The only code that plays a voice. speak(id) shows the subtitle, plays /voices/<id>.mp3 if it exists,
// with its live effect. A missing file is silent and causes no error.
import { audioContext, voiceChain } from './audio'
import { useProgress, useSettings } from './store'
import { useUi } from './ui'
import { effectOf, lines, readingMs, voiceNames } from './voices'

const exists = new Map<string, Promise<boolean>>()

function fileExists(id: string): Promise<boolean> {
  let p = exists.get(id)
  if (!p) {
    p = fetch(`/voices/${id}.mp3`, { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('audio'))
      .catch(() => false)
    exists.set(id, p)
  }
  return p
}

/** Load the voices of a room when the visitor approaches it. */
export function preloadVoices(ids: string[]) {
  ids.forEach((id) => void fileExists(id))
}

let current: { audio: HTMLAudioElement | null; timer: number | null; done: () => void } | null = null
let seq = 0

function stopCurrent() {
  if (!current) return
  const c = current
  current = null
  if (c.timer !== null) clearTimeout(c.timer)
  if (c.audio) {
    const a = c.audio
    // fade out the previous line instead of cutting it
    const fade = setInterval(() => {
      a.volume = Math.max(0, a.volume - 0.15)
      if (a.volume <= 0.01) {
        clearInterval(fade)
        a.pause()
      }
    }, 30)
  }
  c.done()
}

/** Skip the current line (subtitle "Passer" button and Escape). */
export function skipLine() {
  stopCurrent()
  useUi.getState().set({ subtitle: null })
}

export interface SpeakOptions {
  /** quiet lines (mascot silenced) only go to the notebook and a discreet subtitle */
  quiet?: boolean
}

export function speak(id: string, _opts: SpeakOptions = {}): Promise<void> {
  const line = lines[id]
  if (!line) {
    console.warn(`[speak] unknown line id "${id}"`)
    return Promise.resolve()
  }
  stopCurrent()
  const my = ++seq
  const broken = effectOf(id) === 'lost'
  useProgress.getState().hear(id)
  useUi.getState().set({
    subtitle: { key: my, id, speaker: voiceNames[line.voice] ?? line.voice, text: line.text, broken },
  })
  return new Promise<void>((resolve) => {
    const finish = () => {
      if (seq === my) useUi.getState().set({ subtitle: null })
      resolve()
    }
    current = { audio: null, timer: null, done: resolve }
    const fallback = () => {
      if (seq !== my || !current) return
      current.timer = window.setTimeout(() => {
        if (seq === my) {
          current = null
          finish()
        }
      }, readingMs(line.text))
    }
    if (!useSettings.getState().sound) return fallback()
    void fileExists(id).then((ok) => {
      if (seq !== my || !current) return
      if (!ok) return fallback()
      const audio = new Audio(`/voices/${id}.mp3`)
      audio.crossOrigin = 'anonymous'
      const effect = effectOf(id)
      if (effect === 'lost') {
        audio.preservesPitch = false
        audio.playbackRate = 0.9
      }
      const c = audioContext()
      const chain = voiceChain(effect)
      if (c && chain) {
        try {
          c.createMediaElementSource(audio).connect(chain)
        } catch {
          /* play dry */
        }
      }
      current.audio = audio
      audio.onended = () => {
        if (seq === my) {
          current = null
          setTimeout(finish, 350)
        }
      }
      audio.onerror = () => fallback()
      audio.play().catch(() => fallback())
    })
  })
}

/** Plays several lines one after the other. Stops if another line interrupts. */
export async function speakAll(ids: string[]) {
  for (const id of ids) {
    const before = seq
    await speak(id)
    if (seq !== before + 1) return false
  }
  return true
}

/** An extra line, as text only (teams, mascot small talk, AI replies). */
export function say(text: string, speaker = 'Lune'): Promise<void> {
  stopCurrent()
  const my = ++seq
  useUi.getState().set({ subtitle: { key: my, id: null, speaker, text: text.slice(0, 400), broken: false } })
  return new Promise((resolve) => {
    current = {
      audio: null,
      timer: window.setTimeout(() => {
        current = null
        if (seq === my) useUi.getState().set({ subtitle: null })
        resolve()
      }, readingMs(text)),
      done: resolve,
    }
  })
}
