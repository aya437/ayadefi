// The first ten seconds (prompt 03). Opening screen: black, the title, one line, « Appuyez pour vous souvenir ».
// Then the film (public/video/intro.mp4) if it exists, otherwise a real-time prologue made with the scene itself:
// a sentence types itself in 2026, its letters come apart into the far lights, and the camera sinks through the
// fog onto EXT-1. The last frame of the film is the first frame of the world.
import { useEffect, useRef, useState } from 'react'
import { startHeartbeat } from '../core/audio'
import { skipLine, speak } from '../core/speak'
import { useProgress, useSettings } from '../core/store'
import { navigate } from '../core/router'
import { OPENING, UI } from '../content/texts'
import { useCamera, walkTo } from './camera/store'

let videoCheck: Promise<boolean> | null = null
const hasVideo = () =>
  (videoCheck ??= fetch('/video/intro.mp4', { method: 'HEAD' })
    .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('video'))
    .catch(() => false))

const PROMPT = 'raconte-moi quelque chose que je ne sais pas'

/** First visit only. Returning visitors start directly at EXT-1. */
export function OpeningScreen({ onStart }: { onStart: (sound: boolean, film: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => ref.current?.focus(), [])
  const go = (sound: boolean, film = true) => onStart(sound, film)
  return (
    <div
      ref={ref}
      className="opening no-glitch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="opening-title"
      tabIndex={-1}
      onClick={(e) => (e.target as HTMLElement).closest('a, button') || go(true)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement).tagName !== 'A' && (e.preventDefault(), go(true))}
    >
      <h1 id="opening-title">Dernier Croissant</h1>
      <p className="opening__line">{OPENING}</p>
      <button type="button" className="opening__go" onClick={() => go(true)}>Appuyez pour vous souvenir</button>
      <nav className="opening__links" aria-label="Autres façons d’entrer">
        <a href="/plan" onClick={(e) => { e.preventDefault(); navigate('/plan') }}>Sans la 3D</a>
        <a href="/" onClick={(e) => { e.preventDefault(); go(false) }}>Sans le son</a>
        <a href="/" onClick={(e) => { e.preventDefault(); go(true, false) }}>Passer le film</a>
      </nav>
    </div>
  )
}

/** The film, or the real-time prologue. Calls onDone when the camera rests on EXT-1. */
export function Intro({ film, onDone }: { film: boolean; onDone: () => void }) {
  const [mode, setMode] = useState<'check' | 'video' | 'type' | 'scatter' | 'descent'>('check')
  const [typed, setTyped] = useState('')
  const [leaving, setLeaving] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const reduced = useSettings((s) => s.reducedMotion)
  const done = useRef(false)

  const finish = () => {
    if (done.current) return
    done.current = true
    skipLine()
    setLeaving(true)
    useProgress.getState().hear('intro:done')
    // whatever happened, the world rests on EXT-1
    const cam = useCamera.getState()
    if (cam.shotlist?.space === 'exterior' && cam.station !== 'ext-1') cam.goTo('ext-1')
    setTimeout(onDone, 700)
  }

  useEffect(() => {
    let alive = true
    void (film ? hasVideo() : Promise.resolve(false)).then((v) => alive && setMode(v ? 'video' : 'type'))
    return () => {
      alive = false
    }
  }, [film])

  // the prologue: the camera waits high above, a sentence types itself, then the descent
  useEffect(() => {
    if (mode !== 'type') return
    const cam = useCamera.getState()
    const st = cam.shotlist?.stations.find((s) => s.id === 'ext-0')
    if (st) cam.snap({ eye: st.eye, look: st.look, lens: st.lens }, 'ext-0')
    if (reduced) {
      setTyped(PROMPT)
      const t = setTimeout(() => setMode('descent'), 1200)
      return () => clearTimeout(t)
    }
    let i = 0
    const id = setInterval(() => {
      i++
      setTyped(PROMPT.slice(0, i))
      if (i >= PROMPT.length) {
        clearInterval(id)
        setTimeout(() => setMode('scatter'), 900)
      }
    }, 70)
    return () => clearInterval(id)
  }, [mode, reduced])

  useEffect(() => {
    if (mode === 'scatter') {
      const t = setTimeout(() => setMode('descent'), 1700)
      return () => clearTimeout(t)
    }
    if (mode !== 'descent') return
    let alive = true
    void walkTo('ext-1').then(() => {
      if (!alive) return
      void speak('ext-1')
      finish()
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  return (
    <div className={`intro no-glitch is-${mode}${leaving ? ' is-leaving' : ''}`} role="region" aria-label="Prologue">
      {mode === 'video' && (
        <video ref={video} className="intro__video" src="/video/intro.mp4" autoPlay muted={!useSettings.getState().sound} playsInline onEnded={finish} onError={() => setMode('type')} />
      )}
      {(mode === 'type' || mode === 'scatter') && (
        <p className="intro__prompt" aria-label={PROMPT}>
          <span className="intro__year">2026</span>
          {[...typed].map((c, i) => (
            <span key={i} className="intro__ch" style={{ ['--i' as string]: i, ['--dx' as string]: `${((i * 37) % 23) - 11}vw`, ['--dy' as string]: `${-20 - ((i * 53) % 30)}vh` }}>
              {c}
            </span>
          ))}
          <span className="intro__cursor" aria-hidden="true" />
        </p>
      )}
      <div className="intro__actions">
        <button type="button" className="intro__skip" onClick={finish}>{UI.skip}</button>
      </div>
    </div>
  )
}

/** Sound is allowed by the click on the opening screen. */
export function allowSound(on: boolean) {
  useSettings.getState().set({ sound: on, warned: true })
  if (on) startHeartbeat()
}
