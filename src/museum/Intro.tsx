// The intro: public/video/intro.mp4 if it exists, otherwise a short real-time intro (darkness, one heartbeat,
// a spark running along a neuron until it reveals the museum). Its last frame is the first frame of the map.
import { useEffect, useRef, useState } from 'react'
import { sfx, startHeartbeat } from '../core/audio'
import { skipLine, speak } from '../core/speak'
import { useProgress, useSettings } from '../core/store'
import { Button } from '../kit'
import { OPENING, UI } from '../content/texts'

let videoCheck: Promise<boolean> | null = null
const hasVideo = () =>
  (videoCheck ??= fetch('/video/intro.mp4', { method: 'HEAD' })
    .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('video'))
    .catch(() => false))

const NEURON = 'M-40 520 C 180 500, 260 380, 420 400 S 640 520, 780 430 S 930 260, 1010 300'

export function Intro({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<'check' | 'video' | 'live'>('check')
  const [leaving, setLeaving] = useState(false)
  const [muted, setMuted] = useState(true)
  const video = useRef<HTMLVideoElement>(null)
  const reduced = useSettings((s) => s.reducedMotion)
  const done = useRef(false)
  const trail = useRef<SVGPathElement>(null)
  const spark = useRef<SVGCircleElement>(null)

  // the spark runs along the neuron (JS, so it works everywhere; instant with reduced motion)
  useEffect(() => {
    if (mode !== 'live') return
    const path = trail.current
    const dot = spark.current
    if (!path || !dot) return
    const len = path.getTotalLength()
    path.style.strokeDasharray = `${len}`
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - t0) / 14000)
      const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
      const pt = path.getPointAtLength(e * len)
      dot.setAttribute('cx', String(pt.x))
      dot.setAttribute('cy', String(pt.y))
      path.style.strokeDashoffset = `${len * (1 - e)}`
      if (t < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [mode, reduced])

  const finish = () => {
    if (done.current) return
    done.current = true
    skipLine()
    setLeaving(true)
    setTimeout(() => {
      useProgress.getState().hear('intro:done')
      onDone()
      void speak('ext-2')
    }, 600)
  }

  useEffect(() => {
    void hasVideo().then((ok) => setMode(ok ? 'video' : 'live'))
  }, [])

  useEffect(() => {
    if (mode !== 'live') return
    let alive = true
    sfx('step')
    if (useSettings.getState().sound) startHeartbeat()
    void (async () => {
      await speak('ext-1')
      if (!alive) return
      await speak('desk-1')
      if (!alive) return
      await speak('hall-1')
      if (alive) finish()
    })()
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode])

  return (
    <div className={`intro no-glitch${leaving ? ' is-leaving' : ''}`} role="region" aria-label="Introduction">
      {mode === 'video' && (
        <video ref={video} className="intro__video" src="/video/intro.mp4" autoPlay muted={muted} playsInline onEnded={finish} onError={() => setMode('live')} />
      )}
      {mode === 'live' && (
        <svg className={`intro__neuron${reduced ? ' is-still' : ''}`} viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="spark">
              <stop offset="0" stopColor="#fff6df" />
              <stop offset=".35" stopColor="#ffb95a" />
              <stop offset="1" stopColor="#ffb95a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={NEURON} className="intro__axon" />
          <path ref={trail} d={NEURON} className="intro__trail" />
          <circle ref={spark} r="26" fill="url(#spark)" />
        </svg>
      )}
      {mode === 'live' && <p className="intro__line">{OPENING}</p>}
      <div className="intro__actions">
        {mode === 'video' && (
          <Button onClick={() => { setMuted(false); if (video.current) video.current.muted = false; useSettings.getState().set({ sound: true }) }}>
            {muted ? 'Le son' : 'Son activé'}
          </Button>
        )}
        <Button onClick={finish}>{UI.skip}</Button>
      </div>
    </div>
  )
}
