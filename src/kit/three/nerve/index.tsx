// The nerve system of the kit. One NerveNetwork per space; <Nerves> draws it in one call and keeps time;
// <NerveLights> follows the newest impulse heads with 2 pooled lights; <NerveAmbient> keeps the brain calm
// (one far impulse every 4 to 8 s, at irregular times).
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useSettings } from '../../../core/store'
import { livingMaterial, type LivingOptions } from './material'
import { NerveNetwork } from './network'

export { NerveNetwork, pointAt, PULSE_GLSL, SLOTS } from './network'
export { makeGraph, plan, nodeByName, polyLength, RING_PAUSE, type NerveGraph, type NerveNode, type V3 } from './graph'
export { grow, mergeGrowths, rng, rallChild, type Branch, type GrowOptions } from './grow'
export { tubesGeometry, dendriteTubes, type TubeInput, type Detail } from './mesh'
export { livingMaterial } from './material'

/** Keeps a network's clock and its material uniforms. Mount once per network. */
export function useNerveClock(net: NerveNetwork, materials: THREE.Material[]) {
  const reduced = useSettings((s) => s.reducedMotion)
  useFrame((_, dt) => {
    net.tick(dt)
    for (const m of materials) {
      const u = m.userData.uniforms
      if (!u) continue
      if (u.uNerveTime) u.uNerveTime.value = net.time
      if (u.uReduced) u.uReduced.value = reduced ? 1 : 0
    }
  })
}

export function Nerves({ net, geometry, living, castShadow = false }: { net: NerveNetwork; geometry: THREE.BufferGeometry; living?: LivingOptions; castShadow?: boolean }) {
  const mat = useMemo(() => livingMaterial(net, living), [net, living])
  useNerveClock(net, [mat])
  useEffect(() => () => mat.dispose(), [mat])
  return <mesh geometry={geometry} material={mat} castShadow={castShadow} receiveShadow />
}

/** Two point lights riding the newest impulse heads, so the walls around warm as they pass. */
export function NerveLights({ nets, intensity = 3, distance = 3.5 }: { nets: NerveNetwork[]; intensity?: number; distance?: number }) {
  const lights = useRef<(THREE.PointLight | null)[]>([])
  useFrame(() => {
    const heads = nets.flatMap((n) => n.pulses.filter((p) => !p.lost).map((p) => ({ n, p }))).sort((a, b) => b.p.t0 - a.p.t0)
    let k = 0
    for (const { n, p } of heads) {
      if (k >= lights.current.length) break
      const h = n.head(p)
      if (!h) continue
      const l = lights.current[k++]
      if (!l) continue
      l.position.set(h[0], h[1], h[2])
      l.intensity = intensity * p.strength
    }
    for (; k < lights.current.length; k++) if (lights.current[k]) lights.current[k]!.intensity = 0
  })
  return (
    <>
      {[0, 1].map((i) => (
        <pointLight key={i} ref={(el) => (lights.current[i] = el)} color="#ffb060" intensity={0} distance={distance} decay={2} />
      ))}
    </>
  )
}

/** The calm brain: now and then, one far impulse runs somewhere. */
export function NerveAmbient({ net, sources, min = 4, max = 8 }: { net: NerveNetwork; sources: number[]; min?: number; max?: number }) {
  const nextAt = useRef(2 + Math.random() * 3)
  useFrame(() => {
    if (net.time < nextAt.current || !sources.length) return
    nextAt.current = net.time + min + Math.random() * (max - min)
    net.fire(sources[Math.floor(Math.random() * sources.length)], { strength: 0.55, distance: 20 })
  })
  return null
}
export { Synapse, type SynapseHandle } from './synapse'
