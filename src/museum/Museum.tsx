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
import { Carnet, MapCard, MapPins, Onboarding, Refus, Search, SettingsPanel, TopBar } from './Overlays'
import { Quiz } from './Quiz'
import { MemoryRoom3D, TrialRoom3D, useTrialModule } from './RoomScene'
import { MemoryOverlay, TrialOverlay } from './RoomOverlay'
import { refuse } from './navigation'
import { CameraRig } from './camera/CameraRig'
import { useCameraInput } from './camera/input'
import { CueDriver } from '../kit/three/light'
import { SpaceDirector } from './spaces/SpaceDirector'
import { ROOM_CENTER, type SpaceId } from './spaces'
import { Axone } from './spaces/axone'
import { SPACES } from './spaces'
import { Exterior } from './spaces/exterior'
import { Hall } from './spaces/hall'
import { roomTone } from '../core/audio'
import { finishTrial } from './unlock'
import { UI } from '../content/texts'
import { ForgottenWelcome, LampInPocket, OubliOverlay, SkipSequence } from './StoryOverlays'
import { playGrandOubli, useStoryDirector } from './story'
import { DevToolbar } from '../pages/DevToolbar'

export function Museum({ room, dev = false }: { room: RoomId | null; dev?: boolean }) {
  const p = useProgress((s) => s.p)
  const jury = useProgress((s) => s.jury)
  // screenshots: ?capture=first-frame or ?station=<space>.<id> hide the whole interface
  const capture = searchParam('capture') === 'first-frame' || !!searchParam('station')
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

  // reduced motion: places change with a 250 ms dissolve; otherwise the visitor walks through the axone
  useEffect(() => {
    if (!reduced) return
    setFade(true)
    const t = setTimeout(() => setFade(false), 250)
    return () => clearTimeout(t)
  }, [room, reduced])
  // a direct link to a room starts inside it: no intro, no pop-up
  const [landedInRoom] = useState(() => !!room)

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
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  useCameraInput(root, !capture)
  const entered = useUi((s) => s.entered)
  // back from a room, the visitor is inside: '/' is the hall
  useEffect(() => {
    if (shown && !useUi.getState().entered) useUi.getState().set({ entered: true })
  }, [shown])
  const spaceId: SpaceId = shown ?? (entered ? 'hall' : 'exterior')
  const quality = useQuality()

  const trialId = (shown && kindOf(shown) === 'trial' ? shown : 'salle-1') as TrialId
  const isTrial = !!shown && kindOf(shown) === 'trial'
  const ctx = useRoomContext(trialId, { dev, onComplete: finishTrial })
  const { mod, error } = useTrialModule(isTrial ? trialId : null)
  return (
    <div ref={setRoot} className={`museum${p.finale === 'forgotten' ? ' is-forgotten' : ''}${shown ? ' has-room' : ''}`}>
      <World capture={capture} forgotten={p.finale === 'forgotten' ? 1 : 0} dawn={p.finale === 'restored' ? 1 : 0} onReady={() => setReady(true)}>
        <group key={spaceId}>
          {!shown ? (
            spaceId === 'exterior' ? <Exterior quality={quality} /> : <Hall />
          ) : (
            <group position={ROOM_CENTER}>
              {isTrial ? <TrialRoom3D id={trialId} mod={mod} ctx={ctx} /> : <MemoryRoom3D id={shown as MemoryId} />}
            </group>
          )}
          {SPACES[spaceId].entrance && <Axone exitColor={SPACES[spaceId].color} />}
          <SpaceDirector id={spaceId} />
        </group>
      </World>
      {shown && !capture && (isTrial ? <TrialOverlay key={shown} id={trialId} mod={mod} error={error} ctx={ctx} dev={dev} /> : <MemoryOverlay key={shown} id={shown as MemoryId} />)}
      <div className={`fade${fade ? ' is-on' : ''}`} aria-hidden="true" />
      {!ready && !capture && (
        <div className="loader" role="status">
          <MoonIcon phase={0.2} size={56} />
          <p>{UI.loading}</p>
        </div>
      )}
      {!capture && (
        <>
          {!shown && entered && (
            <>
              <MapPins />
              <Search />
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
          {!dev && !(landedInRoom && shown) && <Onboarding />}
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
  const forced = searchParam('quality') as 'low' | 'medium' | 'high' | null
  const q = useSettings((s) => forced ?? s.quality)
  const auto = useUi((s) => s.autoQuality)
  return q === 'auto' ? auto : q
}

/** The single canvas. Quality: pixel ratio, bloom and shadows follow the setting. */
export function World({ children, capture, forgotten, dawn, onReady }: { children: ReactNode; capture: boolean; forgotten: number; dawn: number; onReady: () => void }) {
  const quality = useQuality()
  const dpr: [number, number] = capture ? [window.devicePixelRatio, window.devicePixelRatio] : quality === 'low' ? [0.7, 1] : quality === 'high' ? [1, 2] : [1, 1.4]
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
        <CameraRig />
        <CueDriver />
        <CodeEnvironment intensity={0.16} />
        <AnchorProjector />
        <AutoQuality />
        <Ready onReady={onReady} />
        <Post quality={quality} forgotten={forgotten} dawn={dawn} frozen={capture} />
      </Suspense>
    </Canvas>
  )
}
