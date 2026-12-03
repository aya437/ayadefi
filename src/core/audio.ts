// The one sound engine. Everything is synthesized with Web Audio: no copyrighted files.
// Voice files are played through here only (see speak.ts).
import { useSettings } from './store'
import type { VoiceEffect } from './voices'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let heartTimer: number | null = null
let toneNodes: AudioNode[] = []
/** 0..1 how alive the heartbeat is; 0 stops it */
let heartLevel = 1

function ensure(): AudioContext | null {
  if (!useSettings.getState().sound) return null
  if (!ctx) {
    try {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0.8
      master.connect(ctx.destination)
    } catch {
      return null
    }
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export const audioContext = () => ensure()
export const masterOut = () => (ensure() ? master : null)

function env(g: GainNode, t: number, a: number, peak: number, d: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d)
}

function thump(t: number, freq: number, vol: number) {
  const c = ctx!
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(freq, t)
  o.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.18)
  env(g, t, 0.012, vol, 0.22)
  o.connect(g).connect(master!)
  o.start(t)
  o.stop(t + 0.3)
}

/** Soft heartbeat. Slightly too regular: it is the fan of a machine (a clue). */
export function startHeartbeat() {
  if (heartTimer !== null || !ensure()) return
  const beat = () => {
    if (!ctx || heartLevel <= 0) return
    const t = ctx.currentTime + 0.05
    thump(t, 62, 0.22 * heartLevel)
    thump(t + 0.28, 54, 0.14 * heartLevel)
  }
  beat()
  heartTimer = window.setInterval(beat, 1100)
}

export function setHeartLevel(v: number) {
  heartLevel = Math.max(0, Math.min(1, v))
}

export function stopAll() {
  if (heartTimer !== null) clearInterval(heartTimer)
  heartTimer = null
  toneNodes.forEach((n) => {
    try {
      ;(n as OscillatorNode).stop?.()
    } catch {
      /* already stopped */
    }
    n.disconnect()
  })
  toneNodes = []
}

/** Low room tone, filtered noise. */
export function roomTone(on: boolean) {
  toneNodes.forEach((n) => n.disconnect())
  toneNodes = []
  const c = ensure()
  if (!on || !c) return
  const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.5
  const src = c.createBufferSource()
  src.buffer = buf
  src.loop = true
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = 220
  const g = c.createGain()
  g.gain.value = 0.05
  src.connect(f).connect(g).connect(master!)
  src.start()
  toneNodes = [src, f, g]
}

export type Sfx = 'chime' | 'door' | 'step' | 'card' | 'chip' | 'fail' | 'click' | 'whoosh'

export function sfx(kind: Sfx) {
  const c = ensure()
  if (!c) return
  const t = c.currentTime + 0.01
  const tone = (freq: number, at: number, dur: number, vol: number, type: OscillatorType = 'sine') => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.value = freq
    env(g, at, 0.01, vol, dur)
    o.connect(g).connect(master!)
    o.start(at)
    o.stop(at + dur + 0.05)
  }
  const noise = (at: number, dur: number, vol: number, freq: number) => {
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
    const s = c.createBufferSource()
    s.buffer = buf
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = freq
    const g = c.createGain()
    g.gain.value = vol
    s.connect(f).connect(g).connect(master!)
    s.start(at)
  }
  switch (kind) {
    case 'chime':
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * 0.12, 1.6, 0.08))
      break
    case 'door':
      tone(70, t, 0.9, 0.12, 'triangle')
      noise(t, 0.6, 0.15, 300)
      break
    case 'step':
      noise(t, 0.08, 0.12, 900)
      break
    case 'card':
      noise(t, 0.05, 0.2, 3000)
      break
    case 'chip':
      tone(2400, t, 0.06, 0.05, 'square')
      tone(3100, t + 0.03, 0.05, 0.04, 'square')
      break
    case 'fail':
      tone(220, t, 0.4, 0.07, 'triangle')
      tone(207, t + 0.15, 0.5, 0.06, 'triangle')
      break
    case 'click':
      tone(1200, t, 0.03, 0.04)
      break
    case 'whoosh':
      noise(t, 0.9, 0.12, 500)
      break
  }
}

/** Builds the live effect chain for a voice line. Returns the input node. */
export function voiceChain(effect: VoiceEffect): AudioNode | null {
  const c = ensure()
  if (!c || !master) return null
  const input = c.createGain()
  const out = c.createGain()
  out.connect(master)
  if (effect === 'selma' || effect === 'lost') {
    const delay = c.createDelay(1)
    delay.delayTime.value = effect === 'lost' ? 0.31 : 0.19
    const fb = c.createGain()
    fb.gain.value = effect === 'lost' ? 0.42 : 0.22
    const wet = c.createGain()
    wet.gain.value = 0.25
    input.connect(out)
    input.connect(delay)
    delay.connect(fb).connect(delay)
    delay.connect(wet).connect(out)
    if (effect === 'lost') {
      // dropouts: the gain falls to zero at random moments
      const t0 = c.currentTime
      for (let i = 0; i < 12; i++) {
        const at = t0 + 0.4 + i * (0.35 + Math.random() * 0.4)
        out.gain.setValueAtTime(1, at)
        out.gain.setValueAtTime(0.05, at + 0.02)
        out.gain.setValueAtTime(1, at + 0.08 + Math.random() * 0.12)
      }
    }
  } else if (effect === 'inspecteur') {
    // heard through the glass of the booth
    const hp = c.createBiquadFilter()
    hp.type = 'highpass'
    hp.frequency.value = 380
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3200
    const shaper = c.createWaveShaper()
    const curve = new Float32Array(256)
    for (let i = 0; i < 256; i++) {
      const x = (i / 128) - 1
      curve[i] = Math.tanh(2.2 * x)
    }
    shaper.curve = curve
    input.connect(hp).connect(lp).connect(shaper).connect(out)
  } else {
    input.connect(out)
  }
  return input
}
