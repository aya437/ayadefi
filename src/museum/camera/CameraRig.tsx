// The one camera of the site (docs/CINEMA.md A): walks between stations like a person, free look with a
// spring-limited head, scroll scrubs along the path, the body bobs and breathes. Frame-rate independent.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useSettings } from '../../core/store'
import { Spring3, springStep } from './spring'
import { bob, breath, feetProgress, gazeProgress } from './walk'
import { isPortrait, live, stationOf, useCamera } from './store'
import { lensToFov, type Vec3 } from './types'

const DEG = Math.PI / 180
const look = { yaw: 0, pitch: 0, vYaw: 0, vPitch: 0, tYaw: 0, tPitch: 0, lastInput: 0, parX: 0, parY: 0 }
let wheelVel = 0

/** Head offset requested by input, in degrees (clamped by the station's headroom). */
export function addLook(dYaw: number, dPitch: number) {
  const st = stationOf(useCamera.getState().shotlist, useCamera.getState().station)
  const h = st?.headroom ?? { yaw: 60, pitch: 20 }
  look.tYaw = Math.max(-h.yaw, Math.min(h.yaw, look.tYaw + dYaw))
  look.tPitch = Math.max(-h.pitch, Math.min(h.pitch, look.tPitch + dPitch))
  look.lastInput = performance.now()
}

/** Wheel or touch: move along the current path (metres). */
export function scrub(metres: number) {
  const { walk, station, shotlist, previous } = useCamera.getState()
  if (!walk) {
    const st = stationOf(shotlist, station)
    if (!st) return
    const to = metres > 0 ? st.next[0]?.to : previous
    if (to) useCamera.getState().goTo(to, { scrub: true })
    wheelVel = metres * 6
    return
  }
  if (!walk.scrub) useCamera.getState().set({ walk: { ...walk, scrub: true } })
  wheelVel += metres * 6
}

const tmpEye = new THREE.Vector3()
const tmpLook = new THREE.Vector3()
const fwd = new THREE.Vector3()
const right = new THREE.Vector3()
const up = new THREE.Vector3(0, 1, 0)

export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const springs = useRef<{ eye: Spring3; look: Spring3 } | null>(null)
  const travelled = useRef(0)
  const lens = useRef(35)
  const snapKey = useCamera((s) => s.snapKey)
  const reduced = useSettings((s) => s.reducedMotion)

  useEffect(() => useCamera.getState().set({ cut: reduced }), [reduced])

  // jumps: new space, ?station=, reduced-motion cut
  useEffect(() => {
    const { rest } = useCamera.getState()
    springs.current = { eye: new Spring3(rest.eye, 0.18), look: new Spring3(rest.look, 0.12) }
    lens.current = rest.lens
    Object.assign(live, { eye: [...rest.eye], look: [...rest.look], lens: rest.lens, speed: 0 })
    look.yaw = look.pitch = look.tYaw = look.tPitch = 0
  }, [snapKey])

  // the resting pointer gives a little parallax on desktop
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      look.parX = (e.clientX / innerWidth - 0.5) * 2
      look.parY = (e.clientY / innerHeight - 0.5) * 2
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const store = useCamera.getState()
    const frozen = store.frozen
    const sp = springs.current
    if (!sp) return
    let eyeT: Vec3 = store.rest.eye
    let lookT: Vec3 = store.rest.look
    let lensT = store.rest.lens
    let speed = 0
    const w = store.walk
    if (w) {
      if (w.scrub) {
        // the wheel moves the clock; past 85 % the walk finishes by itself
        w.tau = Math.max(0, Math.min(w.duration, w.tau + (wheelVel * dt) / Math.max(0.3, w.length / w.duration)))
        wheelVel *= Math.exp(-dt * 3.2)
        if (feetProgress(w.prof, w.length, w.tau) > 0.85) w.scrub = false
        if (w.tau <= 0 && wheelVel < 0) {
          useCamera.getState().set({ walk: null, rest: { eye: w.eye.at(0), look: w.look.at(0), lens: w.lensFrom } })
        }
      } else w.tau += dt
      const uf = feetProgress(w.prof, w.length, w.tau)
      const ug = gazeProgress(w.prof, w.length, w.tau)
      eyeT = w.eye.at(uf * w.eye.length)
      lookT = w.look.at(ug * w.look.length)
      lensT = w.lensFrom + (w.lensTo - w.lensFrom) * ug
      speed = w.prof.speed(Math.max(0, w.tau - 0.25))
      if (w.tau >= w.duration && !w.scrub) {
        useCamera.getState().set({ walk: null, station: w.to ?? store.station })
        w.onArrive?.()
      }
    }
    const e = frozen ? sp.eye.x : sp.eye.step(eyeT, dt)
    const l = frozen ? sp.look.x : sp.look.step(lookT, dt)
    if (frozen) {
      sp.eye.snap(eyeT)
      sp.look.snap(lookT)
    }
    // lens: at most 8 mm per second, and only while moving (a rest target is reached the same way)
    const maxStep = 8 * dt
    lens.current = frozen ? lensT : lens.current + Math.max(-maxStep, Math.min(maxStep, lensT - lens.current))

    // free look returns 2.5 s after the last input, over 1.6 s
    if (performance.now() - look.lastInput > 2500) {
      look.tYaw *= Math.exp(-dt * 2)
      look.tPitch *= Math.exp(-dt * 2)
    }
    ;[look.yaw, look.vYaw] = springStep(look.yaw, look.vYaw, look.tYaw + (frozen ? 0 : look.parX * 1.5), 0.25, dt)
    ;[look.pitch, look.vPitch] = springStep(look.pitch, look.vPitch, look.tPitch - (frozen ? 0 : look.parY * 0.8), 0.25, dt)

    tmpEye.set(...(frozen ? eyeT : e))
    tmpLook.set(...(frozen ? lookT : l))
    fwd.subVectors(tmpLook, tmpEye)
    const dist = fwd.length() || 1
    fwd.normalize()
    right.crossVectors(fwd, up).normalize()

    // body: step bob while walking, slow breath at rest, roll into curves
    travelled.current += speed * dt
    let roll = 0
    if (!frozen) {
      const [bx, by] = bob(travelled.current, speed)
      const [nx, ny, nr] = breath(state.clock.elapsedTime)
      const rest = Math.max(0, 1 - speed / 0.4)
      tmpEye.addScaledVector(right, bx + nx * rest)
      tmpEye.y += by + ny * rest
      roll = nr * DEG * rest
      if (w) roll += Math.max(-0.6, Math.min(0.6, -look.vYaw * 0.02)) * DEG
    }

    // head turn: rotate the gaze around the eye
    const yaw = -look.yaw * DEG
    const pitch = look.pitch * DEG
    const dir = fwd.clone().applyAxisAngle(up, yaw)
    dir.applyAxisAngle(new THREE.Vector3().crossVectors(dir, up).normalize(), pitch)
    camera.position.copy(tmpEye)
    camera.up.set(Math.sin(roll), Math.cos(roll), 0)
    camera.lookAt(tmpEye.clone().addScaledVector(dir, dist))

    // frames are composed at 16:9 and cropped like a video with object-fit: cover (prompt 03):
    // wider windows keep the composed width, narrower ones keep the composed height. Portrait phones keep
    // 70 % of the composed width and tilt 3 degrees down (CINEMA A).
    let fov = lensToFov(lens.current)
    const aspect = state.size.width / Math.max(1, state.size.height)
    if (aspect > 16 / 9) fov = (2 * Math.atan((Math.tan((fov * DEG) / 2) * (16 / 9)) / aspect)) / DEG
    else if (aspect < 1 && isPortrait()) {
      const h = 2 * Math.atan(Math.tan((fov * DEG) / 2) * (16 / 9))
      fov = (2 * Math.atan(Math.tan((h * 0.7) / 2) / aspect)) / DEG
      camera.rotateX(-3 * DEG)
    }
    if (Math.abs(camera.fov - fov) > 1e-3) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    live.eye = [tmpEye.x, tmpEye.y, tmpEye.z]
    live.look = [tmpLook.x, tmpLook.y, tmpLook.z]
    live.lens = lens.current
    live.speed = speed
  }, -1)

  return null
}
