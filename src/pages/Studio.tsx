// /dev/kit (the photographed study set) and /dev/camera/<space> (draw paths, fly freely, K copies a Station, G grid).
import { Line } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useState } from 'react'
import { kindOf, type MemoryId, type TrialId } from '../core/progress'
import { useRoomContext } from '../core/roomContext'
import { navigate } from '../core/router'
import { World } from '../museum/Museum'
import { Hall } from '../museum/spaces/hall'
import { MemoryRoom3D, TrialRoom3D } from '../museum/RoomScene'
import { spline } from '../museum/camera/spline'
import { live, useCamera } from '../museum/camera/store'
import { useCameraInput } from '../museum/camera/input'
import { SPACES, ROOM_CENTER, type SpaceId } from '../museum/spaces'
import { SpaceDirector } from '../museum/spaces/SpaceDirector'
import { Axone } from '../museum/spaces/axone'
import { KitSet } from '../museum/spaces/kit'
import { Exterior } from '../museum/spaces/exterior'
import { Atmosphere, study } from '../museum/spaces/atmosphere'
import type { Vec3 } from '../museum/camera/types'

function TrialShell({ id }: { id: TrialId }) {
  const ctx = useRoomContext(id, { dev: true })
  return <TrialRoom3D id={id} mod={null} ctx={ctx} />
}

export function SpaceScene({ id }: { id: SpaceId }) {
  if (id === 'kit') return <KitSet />
  if (id === 'atmosphere') return <Atmosphere />
  if (id === 'exterior') return <Exterior />
  if (id === 'hall') return <Hall />
  if (id === 'axone') return <color attach="background" args={['#000000']} />
  return (
    <group position={ROOM_CENTER}>
      {kindOf(id) === 'trial' ? <TrialShell id={id as TrialId} /> : <MemoryRoom3D id={id as MemoryId} />}
    </group>
  )
}

/** Lines of every leg between stations, and a small cross at each station. */
function Paths() {
  const shotlist = useCamera((s) => s.shotlist)
  const lines = useMemo(() => {
    if (!shotlist) return []
    const out: { key: string; pts: Vec3[]; look: Vec3[] }[] = []
    for (const st of shotlist.stations)
      for (const leg of st.next) {
        const to = shotlist.stations.find((x) => x.id === leg.to)
        if (!to) continue
        const e = spline([st.eye, ...(leg.via ?? []), to.eye])
        const pts = Array.from({ length: 30 }, (_, i) => e.at((e.length * i) / 29))
        out.push({ key: `${st.id}>${leg.to}`, pts, look: [st.eye, st.look] })
      }
    return out
  }, [shotlist])
  return (
    <group>
      {lines.map((l) => (
        <group key={l.key}>
          <Line points={l.pts} color="#ffb95a" lineWidth={1.5} />
          <Line points={l.look} color="#5fa8dc" lineWidth={1} dashed dashSize={0.1} gapSize={0.08} />
        </group>
      ))}
    </group>
  )
}

const keys = new Set<string>()
/** Free flight: WASD / QE, drag to look (the camera input), [ ] lens. */
function Fly() {
  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.add(e.key.toLowerCase())
    const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase())
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    return () => {
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
    }
  }, [])
  useFrame((_, dt) => {
    const cam = useCamera.getState()
    if (cam.walk) return
    const r = cam.rest
    const f: Vec3 = [r.look[0] - r.eye[0], 0, r.look[2] - r.eye[2]]
    const l = Math.hypot(f[0], f[2]) || 1
    f[0] /= l
    f[2] /= l
    const side: Vec3 = [-f[2], 0, f[0]]
    const v = (keys.has('shift') ? 6 : 2) * dt
    const m: Vec3 = [0, 0, 0]
    const add = (d: Vec3, k: number) => {
      m[0] += d[0] * v * k
      m[2] += d[2] * v * k
    }
    if (keys.has('w')) add(f, 1)
    if (keys.has('s')) add(f, -1)
    if (keys.has('d')) add(side, 1)
    if (keys.has('a')) add(side, -1)
    if (keys.has('e')) m[1] += v
    if (keys.has('q')) m[1] -= v
    let lens = r.lens
    if (keys.has('[')) lens = Math.max(16, lens - 20 * dt)
    if (keys.has(']')) lens = Math.min(85, lens + 20 * dt)
    if (m[0] || m[1] || m[2] || lens !== r.lens)
      useCamera.setState({ rest: { eye: [r.eye[0] + m[0], r.eye[1] + m[1], r.eye[2] + m[2]], look: [r.look[0] + m[0], r.look[1] + m[1], r.look[2] + m[2]], lens } })
  })
  return null
}

const fmt = (v: readonly number[]) => `[${v.map((x) => +x.toFixed(2)).join(', ')}]`

export default function Studio({ space, tools = false, nerve = false }: { space: SpaceId; tools?: boolean; nerve?: boolean }) {
  const [grid, setGrid] = useState(false)
  const [copied, setCopied] = useState('')
  const [root, setRoot] = useState<HTMLDivElement | null>(null)
  useCameraInput(root)
  useEffect(() => {
    if (!tools) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'g' || e.key === 'G') setGrid((g) => !g)
      if (e.key === 'k' || e.key === 'K') {
        const line = `{ id: 'x', eye: ${fmt(live.eye)}, look: ${fmt(live.look)}, lens: ${Math.round(live.lens)}, next: [] },`
        void navigator.clipboard?.writeText(line)
        setCopied(line)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [tools])
  return (
    <div ref={setRoot} className="museum studio">
      <World capture={false} forgotten={0} dawn={0} onReady={() => undefined}>
        <group key={space}>
          <SpaceScene id={space} />
          {SPACES[space].entrance && <Axone exitColor={SPACES[space].color} />}
          <SpaceDirector id={space} />
          {tools && <Paths />}
          {tools && <Fly />}
        </group>
      </World>
      {nerve && (
        <div className="dev-toolbar no-glitch">
          <strong>nerf</strong>
          <button type="button" onClick={() => study.net?.fire(0, { strength: 1, distance: 6 })}>Onde depuis la racine</button>
          <button type="button" onClick={() => study.net && study.net.fire(0, { to: study.tips[Math.floor(Math.random() * study.tips.length)], strength: 1, distance: 6 })}>Vers une pointe</button>
          <button type="button" onClick={() => study.net?.fire(0, { strength: 1, lost: true, reach: 3, distance: 6 })}>Signal perdu</button>
          <button type="button" onClick={() => { for (let i = 0; i < 4; i++) setTimeout(() => study.net?.fire(0, { strength: 0.7, distance: 20 }), i * 400) }}>Vague</button>
        </div>
      )}
      {grid && (
        <div className="studio__grid" aria-hidden="true">
          <i /><i /><i /><i />
        </div>
      )}
      {tools && !new URLSearchParams(location.search).get('station') && (
        <div className="dev-toolbar no-glitch">
          <strong>{space}</strong>
          {useCamera.getState().shotlist?.stations.map((s) => (
            <button key={s.id} type="button" onClick={() => useCamera.getState().goTo(s.id)}>{s.id}</button>
          ))}
          <span>WASD QE, glisser, [ ] objectif, K copie, G grille</span>
          {copied && <code>{copied}</code>}
          <select value={space} onChange={(e) => navigate(`/dev/camera/${e.target.value}`)}>
            {Object.keys(SPACES).map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
      )}
    </div>
  )
}
