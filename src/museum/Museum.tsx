// The museum: one 3D canvas for the whole site, and the interface on top.
import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { canEnter, kindOf, type MemoryId, type RoomId, type TrialId } from '../core/progress'
import { useRoomContext } from '../core/roomContext'
import { searchParam } from '../core/router'
import { useProgress, useSettings } from '../core/store'
import { useUi } from '../core/ui'
import { Dialogue } from '../kit/Dialogue'
import { MapScene } from './MapScene'
import { Carnet, MapCard, MapControls, MiniMap, Onboarding, Refus, Search, SettingsPanel, TopBar } from './Overlays'
import { Quiz } from './Quiz'
import { MemoryRoom3D, TrialRoom3D, useTrialModule } from './RoomScene'
import { MemoryOverlay, TrialOverlay } from './RoomOverlay'
import { refuse } from './navigation'
import { DevToolbar } from '../pages/DevToolbar'

export function Museum({ room, dev = false }: { room: RoomId | null; dev?: boolean }) {
  const p = useProgress((s) => s.p)
  const jury = useProgress((s) => s.jury)
  const capture = searchParam('capture') === 'first-frame'
  const reduced = useSettings((s) => s.reducedMotion)
  const [fade, setFade] = useState(false)

  // a locked room reached by its address plays the refus scene, then returns to the map
  const allowed = !room || dev || canEnter(p, room, { jury })
  useEffect(() => {
    if (room && !allowed) void refuse(room)
  }, [room, allowed])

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
  const trialId = (shown && kindOf(shown) === 'trial' ? shown : 'salle-1') as TrialId
  const isTrial = !!shown && kindOf(shown) === 'trial'
  const ctx = useRoomContext(trialId, { dev })
  const { mod, error } = useTrialModule(isTrial ? trialId : null)
  return (
    <div className={`museum${p.finale === 'forgotten' ? ' is-forgotten' : ''}${shown ? ' has-room' : ''}`}>
      <World capture={capture}>
        {!shown ? <MapScene /> : isTrial ? <TrialRoom3D key={shown} id={trialId} mod={mod} ctx={ctx} /> : <MemoryRoom3D key={shown} id={shown as MemoryId} />}
      </World>
      {shown && !capture && (isTrial ? <TrialOverlay key={shown} id={trialId} mod={mod} error={error} ctx={ctx} dev={dev} /> : <MemoryOverlay key={shown} id={shown as MemoryId} />)}
      <div className={`fade${fade ? ' is-on' : ''}`} aria-hidden="true" />
      {!capture && (
        <>
          {!shown && (
            <>
              <Search />
              <MapControls />
              <MiniMap />
              <MapCard />
            </>
          )}
          <TopBar />
          <Dialogue />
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

/** The single canvas. Quality: pixel ratio and shadows follow the setting. */
function World({ children, capture }: { children: ReactNode; capture: boolean }) {
  const quality = useSettings((s) => s.quality)
  const dpr: [number, number] = quality === 'low' ? [0.75, 1] : quality === 'high' ? [1, 2] : [1, 1.5]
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
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  )
}
