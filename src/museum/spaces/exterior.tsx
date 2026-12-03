// The exterior (docs/CINEMA.md C): black still water (spinal fluid), a stone causeway that is an axon (its low
// lanterns are its rings, the signal jumps from one to the next towards the door), the cell body as a drum and a
// ribbed dome open by a slit with the moon in it, dendrite roots diving into the water, one person with a lantern.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { surface } from '../../kit/three/surface'
import { crescentGeometry } from '../../kit/three/geometry'
import { dendriteTubes, grow, makeGraph, mergeGrowths, rng, NerveLights, NerveNetwork, Nerves, tubesGeometry, type NerveNode, type V3 } from '../../kit/three/nerve'
import { Synapse, type SynapseHandle } from '../../kit/three/nerve/synapse'
import { searchParam } from '../../core/router'
import { useUi } from '../../core/ui'
import { sfx } from '../../core/audio'
import { playCue } from '../../kit/three/light'
import { useCamera } from '../camera/store'

export const EXT = { drum: { r: 24, z: -88, h: 9 }, dome: { r: 22 }, door: { z: -64, h: 5 } }

/** Centre line of the causeway: z from +6 to −62, a 2 m bulge to the right at z = −30. */
export function causeway(z: number): number {
  return 2 * Math.exp(-Math.pow((z + 30) / 16, 2))
}

const ROOT_LIVING = { museumLine: 4, bone: '#5e5048', plum: '#2a1822' }
const LANTERNS = [-2, -14, -26, -38, -50, -62]
/** only three are lit, and they are rings of the axon */
const LIT = new Set([-14, -38, -62])

const waterShader = {
  uniforms: { ...THREE.UniformsLib.fog, color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    #include <fog_pars_vertex>
    void main(){
      vUv = textureMatrix * vec4(position, 1.0);
      vW = (modelMatrix * vec4(position, 1.0)).xyz;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color; uniform sampler2D tDiffuse; uniform float uTime; varying vec4 vUv; varying vec3 vW;
    #include <common>
    #include <fog_pars_fragment>
    void main(){
      // tiny long ripples: the reflection breathes, never shakes
      vec2 d = vec2(sin(vW.z * 0.35 + uTime * 0.4) * 0.6 + sin(vW.x * 0.9 + uTime * 0.25) * 0.3, sin(vW.z * 0.8 - uTime * 0.3)) * 0.0025;
      vec4 uv = vUv; uv.xy += d * uv.w;
      vec3 refl = texture2DProj(tDiffuse, uv).rgb;
      // dark, still, a little cold: most of the light it gets back is the door, the lanterns and the moon
      vec3 c = refl * 0.62 + color;
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
}

function Water({ quality }: { quality: 'low' | 'medium' | 'high' }) {
  const { size } = useThree()
  const mirror = useMemo(() => {
    if (quality === 'low') return null
    const g = new THREE.PlaneGeometry(900, 900)
    const div = quality === 'high' ? 1 : 2
    const r = new Reflector(g, {
      textureWidth: Math.round(size.width / div),
      textureHeight: Math.round(size.height / div),
      color: new THREE.Color('#05070c'),
      shader: waterShader,
      clipBias: 0.002,
    })
    ;(r.material as THREE.ShaderMaterial).fog = true
    r.rotation.x = -Math.PI / 2
    return r
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quality])
  useEffect(() => () => mirror?.dispose(), [mirror])
  useFrame((_, dt) => {
    if (!mirror) return
    const u = (mirror.material as THREE.ShaderMaterial).uniforms
    if (searchParam('capture') !== 'first-frame' && !searchParam('station')) u.uTime.value += dt
  })
  if (!mirror)
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[900, 900]} />
        <meshStandardMaterial color="#04060a" roughness={0.08} metalness={0.6} />
      </mesh>
    )
  return <primitive object={mirror} />
}

function Causeway() {
  const geo = useMemo(() => {
    // a stone strip 3 m wide, 40 cm above the water, swept along the centre line
    const pos: number[] = []
    const idx: number[] = []
    const uv: number[] = []
    const prof: [number, number][] = [[-1.65, -0.6], [-1.55, 0.36], [-1.45, 0.4], [1.45, 0.4], [1.55, 0.36], [1.65, -0.6]]
    const steps = 80
    for (let k = 0; k <= steps; k++) {
      const z = 6 - (68 * k) / steps
      const x = causeway(z)
      let u = 0
      prof.forEach(([px, py], i) => {
        if (i) u += Math.hypot(px - prof[i - 1][0], py - prof[i - 1][1])
        pos.push(x + px, py, z)
        uv.push(u, -z)
      })
    }
    const n = prof.length
    for (let k = 0; k < steps; k++)
      for (let i = 0; i < n - 1; i++) {
        const a = k * n + i
        idx.push(a, a + 1, a + n, a + n, a + 1, a + n + 1)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }, [])
  return <mesh geometry={geo} material={surface('concrete', { mapping: 'uv', tint: '#7d7a75', floorY: -0.6 })} receiveShadow />
}

/** The drum with blind arches, a cornice, and the dome: plaster below, living fibre above, open by a slit. */
function CellBody() {
  const { drum, ribs } = useMemo(() => {
    const d = new THREE.CylinderGeometry(EXT.drum.r, EXT.drum.r + 0.6, EXT.drum.h, 96, 1, true)
    d.translate(0, EXT.drum.h / 2, 0)
    // dome ribs: meridians of a sphere, leaving a 4 m slit over the crown from front to back
    const ribs = []
    const count = 20
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2
      const side = Math.cos(a)
      const pts: V3[] = []
      for (let k = 0; k <= 16; k++) {
        const t = (k / 16) * (Math.PI / 2) * 0.93
        const r = EXT.dome.r * Math.cos(t)
        const x = r * Math.sin(a)
        if (Math.abs(x) < 2.2 && t > 0.6) break // the slit
        pts.push([x, EXT.drum.h + EXT.dome.r * Math.sin(t) * 0.85, r * Math.cos(a)])
      }
      if (pts.length > 2) ribs.push({ points: pts, radii: pts.map((_, k) => 0.55 - k * 0.02), edge: -1, forkDark: 0.1, lumpy: 0.15 })
      void side
    }
    return { drum: d, ribs: tubesGeometry(ribs, 1, 9) }
  }, [])
  // the skin between the ribs: thin, dark glass with a faint warm interior behind
  const skin = useMemo(() => {
    const g = new THREE.SphereGeometry(EXT.dome.r * 0.985, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * 0.85)
    g.translate(0, EXT.drum.h, 0)
    return g
  }, [])
  return (
    <group position={[0, 0, EXT.drum.z]}>
      <mesh geometry={drum} material={surface('plaster', { tint: '#b9b1a4', floorY: -0.5 })} receiveShadow />
      <BlindArches />
      <mesh position={[0, EXT.drum.h + 0.25, 0]} material={surface('plaster', { tint: '#d6cfc2' })}>
        <torusGeometry args={[EXT.drum.r + 0.3, 0.45, 8, 96]} />
      </mesh>
      <mesh geometry={skin}>
        <meshStandardMaterial color="#20160f" emissive="#3a2410" emissiveIntensity={0.35} roughness={0.35} transparent opacity={0.82} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={ribs}>
        <meshStandardMaterial color="#d7ccbb" roughness={0.85} vertexColors />
      </mesh>
    </group>
  )
}

function BlindArches() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const count = 28
  useEffect(() => {
    const m = new THREE.Matrix4()
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.PI / count
      m.makeRotationY(a)
      m.setPosition(Math.sin(a) * (EXT.drum.r + 0.05), 3.6, Math.cos(a) * (EXT.drum.r + 0.05))
      ref.current?.setMatrixAt(i, m)
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} material={surface('plaster', { tint: '#8f877c' })}>
      <boxGeometry args={[2.6, 5.2, 0.25]} />
    </instancedMesh>
  )
}

/** Eight great dendrite roots leave the drum, dive under the water, and come out far away with a few lights. */
function Roots() {
  const { net, geo, lights } = useMemo(() => {
    const list = []
    const lights: V3[] = []
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.3
      const dir: V3 = [Math.sin(a), -0.15, Math.cos(a)]
      const root: V3 = [Math.sin(a) * (EXT.drum.r - 1), 6, EXT.drum.z + Math.cos(a) * (EXT.drum.r - 1)]
      list.push(grow({ seed: 90 + k, root, dir, length: 16, radius: 1.1, depth: 3, angle: 0.5, lengthDecay: 0.7, curl: 0.2, bias: [dir[0], -0.6, dir[2]], biasStrength: 0.4, density: 1.2 }))
      // far away, thin branches rising again from the water, with a small light
      const fr = 120 + (k % 3) * 25
      const far: V3 = [Math.sin(a) * fr, -1, EXT.drum.z + Math.cos(a) * fr]
      list.push(grow({ seed: 200 + k, root: far, dir: [0, 1, 0], length: 9, radius: 0.5, depth: 3, angle: 0.8, lengthDecay: 0.7, curl: 0.4, bias: [0, 1, 0], biasStrength: 0.3, density: 1 }))
      if (k % 2 === 0) lights.push([far[0], 6 + (k % 3) * 2, far[2]])
    }
    const { branches, graph } = mergeGrowths(list)
    return { net: new NerveNetwork(graph), geo: tubesGeometry(dendriteTubes(branches, { spines: false }), 0, 7), lights }
  }, [])
  return (
    <group>
      <Nerves net={net} geometry={geo} living={ROOT_LIVING} />
      {lights.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.35, 8, 6]} />
          <meshBasicMaterial color={new THREE.Color('#ffb060').multiplyScalar(3)} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/** The causeway's axon: the lanterns are its rings; the signal jumps from one to the next towards the door. */
function Lanterns() {
  const { net, geo, nodes } = useMemo(() => {
    const nodes: NerveNode[] = LANTERNS.map((z, i) => ({ pos: [causeway(z) - 1.35, 0.42, z], ring: true, name: `lantern-${i}` }))
    nodes.push({ pos: [0, 0.42, EXT.door.z + 0.6], name: 'door' })
    const edges = nodes.slice(1).map((_, i) => {
      const a = nodes[i].pos
      const b = nodes[i + 1].pos
      const pts: V3[] = []
      for (let k = 0; k <= 10; k++) {
        const z = a[2] + ((b[2] - a[2]) * k) / 10
        pts.push([causeway(z) - 1.35 + (i === nodes.length - 2 ? (1.35 * k) / 10 : 0), 0.42, z])
      }
      return { a: i, b: i + 1, points: pts }
    })
    const graph = makeGraph(nodes, edges)
    const net = new NerveNetwork(graph)
    const geo = tubesGeometry(graph.edges.map((e, i) => ({ points: e.points, radii: e.points.map(() => 0.02), edge: i, forkDark: 0, lumpy: 0 })), 0)
    return { net, geo, nodes }
  }, [])
  const glow = useRef(LANTERNS.map(() => 0))
  const bulbs = useRef<(THREE.MeshBasicMaterial | null)[]>([])
  useEffect(() => {
    net.onNode = (n) => {
      if (n < LANTERNS.length) glow.current[n] = 1
    }
  }, [net])
  const next = useRef(1.5)
  useFrame((_, dt) => {
    if (net.time > next.current) {
      next.current = net.time + 4 + Math.random() * 4
      net.fire(0, { to: LANTERNS.length, strength: 1, distance: 30 })
    }
    LANTERNS.forEach((z, i) => {
      glow.current[i] = Math.max(0, glow.current[i] - dt * 1.2)
      const m = bulbs.current[i]
      if (m) m.color.setRGB(1, 0.62, 0.3).multiplyScalar((LIT.has(z) ? 2.2 : 0.15) + glow.current[i] * 4)
    })
  })
  return (
    <group>
      <Nerves net={net} geometry={geo} living={{ museumLine: -5, bone: '#d9c7a8', plum: '#6a4a3a' }} />
      {LANTERNS.map((z, i) => (
        <group key={z} position={nodes[i].pos}>
          <mesh position={[0, 0.45, 0]} material={surface('brass')}>
            <cylinderGeometry args={[0.035, 0.05, 0.9, 8]} />
          </mesh>
          <mesh position={[0, 0.98, 0]} material={surface('brass')}>
            <torusGeometry args={[0.13, 0.025, 8, 20]} />
          </mesh>
          <mesh position={[0, 0.98, 0]}>
            <sphereGeometry args={[0.07, 12, 8]} />
            <meshBasicMaterial ref={(m) => (bulbs.current[i] = m)} toneMapped={false} />
          </mesh>
          {LIT.has(z) && <pointLight position={[0, 1.1, 0]} color="#ffb060" intensity={3} distance={7} decay={2} />}
        </group>
      ))}
      <NerveLights nets={[net]} intensity={2} distance={4} />
    </group>
  )
}

/** One person with a lantern, seen from behind, long coat. */
function Walker() {
  const ref = useRef<THREE.Group>(null)
  useFrame(({ clock }) => {
    const g = ref.current
    if (!g || searchParam('capture') === 'first-frame' || searchParam('station')) return
    // they walk slowly towards the door, very slowly
    const z = -46 - ((clock.elapsedTime * 0.25) % 14)
    g.position.set(causeway(z) + 0.4, 0.4, z)
  })
  const coat = useMemo(() => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.27, 0), new THREE.Vector2(0.22, 0.7), new THREE.Vector2(0.2, 1.3), new THREE.Vector2(0.15, 1.42), new THREE.Vector2(0, 1.44)], 14), [])
  return (
    <group ref={ref} position={[causeway(-46) + 0.4, 0.4, -46]}>
      <mesh geometry={coat}>
        <meshStandardMaterial color="#14110e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <sphereGeometry args={[0.11, 12, 10]} />
        <meshStandardMaterial color="#1c1612" roughness={0.9} />
      </mesh>
      <mesh position={[0.32, 0.72, -0.05]}>
        <sphereGeometry args={[0.06, 10, 8]} />
        <meshBasicMaterial color={new THREE.Color('#ffb060').multiplyScalar(3.5)} toneMapped={false} />
      </mesh>
      <pointLight position={[0.32, 0.74, -0.05]} color="#ffb060" intensity={2.2} distance={6} decay={2} />
    </group>
  )
}

/** The moon: a thin crescent with a soft earthshine disc, far behind, in the slit of the dome. */
/** Night sky: a dark dome, a faint band of horizon, a few hundred stars. Far plane is 400. */
function Sky() {
  const { mat, stars } = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { uMoon: { value: new THREE.Vector3(18, 62, -300).normalize() } },
      vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uMoon; varying vec3 vD;
        void main(){
          float h = clamp(vD.y, 0.0, 1.0);
          vec3 c = mix(vec3(0.045, 0.06, 0.10), vec3(0.008, 0.011, 0.02), pow(h, 0.45));
          c += vec3(0.05, 0.055, 0.07) * pow(max(dot(vD, uMoon), 0.0), 24.0);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    })
    const n = 700
    const pos = new Float32Array(n * 3)
    const r = rng(7)
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2
      const y = 0.08 + Math.pow(r(), 0.8) * 0.92
      const q = Math.sqrt(1 - y * y)
      pos.set([Math.cos(a) * q * 360, y * 360, Math.sin(a) * q * 360], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return { mat, stars: g }
  }, [])
  return (
    <group>
      <mesh material={mat} renderOrder={-1}>
        <sphereGeometry args={[380, 32, 16]} />
      </mesh>
      <points geometry={stars} renderOrder={-1}>
        <pointsMaterial color="#cfd6e6" size={1.6} sizeAttenuation={false} fog={false} transparent opacity={0.7} depthWrite={false} />
      </points>
    </group>
  )
}

function Moon() {
  const crescent = useMemo(() => crescentGeometry(0.16, 0.01), [])
  return (
    <group position={[18, 62, -300]} scale={9}>
      <mesh>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial color="#141a26" fog={false} />
      </mesh>
      <mesh geometry={crescent} position={[0, 0, 0.01]}>
        <meshBasicMaterial color={new THREE.Color('#e9e2cf').multiplyScalar(2.2)} toneMapped={false} fog={false} />
      </mesh>
    </group>
  )
}

export const extDoor: { current: SynapseHandle | null } = { current: null }

/** At the threshold the synapse opens (spark, warm grains, leaves), and the visitor is inside. */
function DoorDirector() {
  useEffect(
    () =>
      useCamera.subscribe((s, prev) => {
        if (s.station === 'door' && prev.station !== 'door' && s.shotlist?.space === 'exterior') {
          void (extDoor.current?.open() ?? Promise.resolve()).then(() => {
            sfx('door')
            playCue('dark', 0.6)
            setTimeout(() => useUi.getState().set({ entered: true }), 600)
          })
        }
      }),
    [],
  )
  return null
}

export function Exterior({ quality = 'medium' }: { quality?: 'low' | 'medium' | 'high' }) {
  return (
    <group>
      <color attach="background" args={['#04060b']} />
      <Water quality={quality} />
      <Causeway />
      <CellBody />
      <Roots />
      <Lanterns />
      <Walker />
      <Sky />
      <Moon />
      {/* the door of the cell body, a synapse, ajar: a blade of warm light on wet stone */}
      <DoorDirector />
      <Synapse ref={(h) => { extDoor.current = h }} position={[0, 0.4, EXT.door.z + 0.4]} width={2.6} height={4.6} leaf="walnut" />
      <pointLight position={[0, 2.2, EXT.door.z - 1.2]} color="#ffb060" intensity={60} distance={18} decay={2} />
      <mesh position={[0, 0.41, EXT.door.z + 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.6, 6]} />
        <meshBasicMaterial color={new THREE.Color('#ffb060').multiplyScalar(0.35)} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <hemisphereLight args={['#33415e', '#020305', 0.08]} />
      <directionalLight position={[40, 90, -400]} color="#9fb0d0" intensity={0.35} />
    </group>
  )
}
