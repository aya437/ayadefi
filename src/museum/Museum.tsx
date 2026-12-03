// The museum: one 3D canvas for the whole site, and the interface on top.
import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { canEnter, kindOf, shouldStartGrandOubli, type MemoryId, type RoomId, type TrialId } from '../core/progress'
import { useRoomContext } from '../core/roomContext'
import { searchParam } from '../core/router'
import { useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { Dialogue } from '../kit/Dialogue'
import { AnchorProjector, CodeEnvironment, MoonIcon, Post } from '../kit'
import { MapScene } from './MapScene'
import { Carnet, MapCard, MapControls, MapPins, MiniMap, Onboarding, Refus, Search, SettingsPanel, TopBar } from './Overlays'
import { Quiz } from './Quiz'
import { MemoryRoom3D, TrialRoom3D, useTrialModule } from './RoomScene'
import { MemoryOverlay, TrialOverlay } from './RoomOverlay'
import { refuse } from './navigation'
import { nudge, useCam } from './CameraRig'
import { roomTone } from '../core/audio'
import { finishTrial } from './unlock'
import { ForgottenWelcome, LampInPocket, OubliOverlay, SkipSequence } from './StoryOverlays'
import { playGrandOubli, useStoryDirector } from './story'
import { DevToolbar } from '../pages/DevToolbar'

export function Museum({ room, dev = false }: { room: RoomId | null; dev?: boolean }) {
  const p = useProgress((s) => s.p)
  const jury = useProgress((s) => s.jury)
  const capture = searchParam('capture') === 'first-frame'
  const reduced = useSettings((s) => s.reducedMotion)
  const [fade, setFade] = useState(false)
  const [ready, setReady] = useState(false)

  // a locked room reached by its address plays the refus scene, then returns to the map
  // the last door reached by its address starts the Grand Oubli too
  const oubli = !!room && !dev && shouldStartGrandOubli(p, room, { jury })
  const allowed = !room || dev || (canEnter(p, room, { jury }) && !oubli)
  useEffect(() => {
    if (oubli) void playGrandOubli()
    else if (room && !allowed) void refuse(room)
  }, [room, allowed, oubli])

  // short crossfade between places: no visible page load
  useEffect(() => {
    setFade(true)
    const t = setTimeout(() => setFade(false), reduced ? 250 : 600)
    return () => clearTimeout(t)
  }, [room, reduced])

  useEffect(() => {
    const bump = () => useUi.getState().set({ lastActivity: Date.now() })
    addEventListener('pointerdown', bump)
    addEventListener('keydown', bump)
    return () => {
      removeEventListener('pointerdown', bump)
      removeEventListener('keydown', bump)
    }
  }, [])

  const shown = allowed ? room : null
  useStoryDirector(!shown && !dev)
  const sound = useSettings((s) => s.sound)
  useEffect(() => roomTone(sound && !!shown), [sound, shown])
  // keyboard on the map: arrows move, + and - zoom (when no field has focus)
  useEffect(() => {
    if (shown) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select, [role="dialog"]')) return
      const d = useCam.getState().goal.distance * 0.08
      const move: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }
      if (move[e.key]) {
        e.preventDefault()
        nudge({ pan: move[e.key] })
      }
      if (e.key === '+' || e.key === '=') nudge({ zoom: 0.8 })
      if (e.key === '-') nudge({ zoom: 1.25 })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [shown])

  const trialId = (shown && kindOf(shown) === 'trial' ? shown : 'salle-1') as TrialId
  const isTrial = !!shown && kindOf(shown) === 'trial'
  const ctx = useRoomContext(trialId, { dev, onComplete: finishTrial })
  const { mod, error } = useTrialModule(isTrial ? trialId : null)
  return (
    <div className={`museum${p.finale === 'forgotten' ? ' is-forgotten' : ''}${shown ? ' has-room' : ''}`}>
      <World capture={capture} forgotten={p.finale === 'forgotten' ? 1 : 0} dawn={p.finale === 'restored' ? 1 : 0} onReady={() => setReady(true)}>
        {!shown ? <MapScene capture={capture} /> : isTrial ? <TrialRoom3D key={shown} id={trialId} mod={mod} ctx={ctx} /> : <MemoryRoom3D key={shown} id={shown as MemoryId} />}
      </World>
      {shown && !capture && (isTrial ? <TrialOverlay key={shown} id={trialId} mod={mod} error={error} ctx={ctx} dev={dev} /> : <MemoryOverlay key={shown} id={shown as MemoryId} />)}
      <div className={`fade${fade ? ' is-on' : ''}`} aria-hidden="true" />
      {!ready && !capture && (
        <div className="loader" role="status">
          <MoonIcon phase={0.2} size={56} />
          <p>Le musée se souvient…</p>
        </div>
      )}
      {!capture && (
        <>
          {!shown && (
            <>
              <MapPins />
              <Search />
              <MapControls />
              <MiniMap />
              <MapCard />
            </>
          )}
          <TopBar />
          <LampInPocket />
          <Dialogue />
          <SkipSequence />
          <OubliOverlay />
          <ForgottenWelcome />
          <Refus />
          <Quiz />
          <Carnet />
          <SettingsPanel />
          {!dev && <Onboarding />}
          {dev && <DevToolbar room={(room ?? 'salle-1') as TrialId} />}
        </>
      )}
    </div>
  )
}

/** Tells the interface when the first frames are drawn (the loader then fades). */
function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0)
  useFrame(() => {
    if (++n.current === 4) onReady()
  })
  return null
}

/** Picks a render quality from the measured frame rate (setting "Automatique"). */
function AutoQuality() {
  const acc = useRef({ t: 0, n: 0, done: false })
  useFrame((_, dt) => {
    const a = acc.current
    if (a.done || useSettings.getState().quality !== 'auto') return
    a.t += dt
    a.n++
    if (a.t > 3) {
      const fps = a.n / a.t
      a.done = true
      useUi.getState().set({ autoQuality: fps < 38 ? 'low' : fps < 55 ? 'medium' : 'high' })
    }
  })
  return null
}

export function useQuality(): 'low' | 'medium' | 'high' {
  const q = useSettings((s) => s.quality)
  const auto = useUi((s) => s.autoQuality)
  return q === 'auto' ? auto : q
}

/** The single canvas. Quality: pixel ratio, bloom and shadows follow the setting. */
function World({ children, capture, forgotten, dawn, onReady }: { children: ReactNode; capture: boolean; forgotten: number; dawn: number; onReady: () => void }) {
  const quality = useQuality()
  const dpr: [number, number] = capture ? [1, 1] : quality === 'low' ? [0.7, 1] : quality === 'high' ? [1, 2] : [1, 1.4]
  return (
    <Canvas
      className="world"
      dpr={dpr}
      shadows={quality === 'high'}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance', preserveDrawingBuffer: capture }}
      camera={{ fov: 45, near: 0.1, far: 400, position: [0, 30, 60] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        {children}
        <CodeEnvironment intensity={0.16} />
        <AnchorProjector />
        <AutoQuality />
        <Ready onReady={onReady} />
        <Post quality={quality} forgotten={forgotten} dawn={dawn} frozen={capture} />
      </Suspense>
    </Canvas>
  )
}
