// Shows one space at a time. Arriving from another space, the visitor walks out of the axone: the new space is
// mounted and compiled while they stand in the dark start of the passage; if it is slow, the thread pulses.
import { useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { searchParam } from '../../core/router'
import { playCue } from '../../kit/three/light'
import { surfaceTextures } from '../../kit/three/surface'
import { poseOf, stationOf, useCamera, isPortrait } from '../camera/store'
import { axonePath, axonePoint, thread, AXONE } from './axone'
import { SPACES, spaceMemory, type SpaceId } from './index'

declare global {
  interface Window {
    __ready?: boolean
    /** for scripts/shots.mjs */
    __shots?: Record<string, string[]>
    __cam?: typeof useCamera
    __gl?: unknown
  }
}

let previous: SpaceId | null = null

export function SpaceDirector({ id }: { id: SpaceId }) {
  const { gl, scene, camera } = useThree()
  const frames = useRef(-1)
  useLayoutEffect(() => {
    const space = SPACES[id]
    spaceMemory.previous = previous
    const shots = space.shotlist()
    const cam = useCamera.getState()
    const param = searchParam('station')
    const first = previous === null
    previous = id
    window.__ready = false
    window.__cam = useCamera
    window.__gl = gl
    window.__shots = Object.fromEntries(Object.values(SPACES).map((s) => [s.id, s.shotlist().stations.map((x) => x.id)]))
    frames.current = -1
    // textures go to the GPU before the space is seen
    for (const t of surfaceTextures()) if (t.image) gl.initTexture(t)
    if (param && param.startsWith(`${id}.`)) {
      cam.set({ frozen: true })
      cam.setShotlist(shots, param.slice(id.length + 1))
      playCue(space.light, 0)
      void gl.compileAsync(scene, camera).then(() => (frames.current = 0))
      return
    }
    cam.set({ frozen: searchParam('capture') === 'first-frame' })
    if (first || !space.entrance || cam.cut) {
      cam.setShotlist(shots)
      playCue(space.light, first ? 0 : 1.2)
      void gl.compileAsync(scene, camera).then(() => (frames.current = 0))
      return
    }
    // walk out of the passage: start in its dark beginning
    cam.setShotlist(shots)
    const s0 = 0.3
    cam.snap({ eye: axonePoint(s0, 1.6).p, look: axonePoint(s0 + 3.5, 1.5).p, lens: 28 }, null)
    playCue('axone', 0)
    thread.wait = 1
    let cancelled = false
    void gl.compileAsync(scene, camera).then(() => {
      if (cancelled) return
      frames.current = 0
      thread.wait = 0
      const start = stationOf(shots, shots.start)!
      const path = axonePath(s0, AXONE.length)
      useCamera.getState().walkPose(poseOf(start, isPortrait()), {
        via: path.eye.slice(1),
        lookVia: path.look.slice(1),
        seconds: 10.5,
        to: start.id,
      })
      // the light of the room arrives before its picture
      setTimeout(() => !cancelled && playCue(space.light, 2.5), 5200)
    })
    return () => {
      cancelled = true
    }
  }, [id, gl, scene, camera])

  // ready for screenshots: compiled, textures loaded, a few frames drawn
  useFrame(() => {
    if (frames.current < 0) return
    frames.current++
    if (frames.current === 12) {
      const ok = surfaceTextures().every((t) => t.image)
      if (ok) window.__ready = true
      else frames.current = 6
    }
  })
  return null
}
