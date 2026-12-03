// Shared materials. Each one is created once and reused; memory variants are cached by step.
import * as THREE from 'three'
import { colors } from '../tokens'

const pearl = new THREE.Color(colors.pearl)
const grey = new THREE.Color(colors.forgotten)
const glassBlue = new THREE.Color(colors.glass)
const amber = new THREE.Color(colors.amber)

/** memory is quantized so materials stay shared (5 variants at most) */
export const memoryStep = (m: number) => Math.round(Math.max(0, Math.min(1, m)) * 4) / 4

const cache = new Map<string, THREE.Material>()
function cached<T extends THREE.Material>(key: string, make: () => T): T {
  let m = cache.get(key) as T | undefined
  if (!m) {
    m = make()
    cache.set(key, m)
  }
  return m
}

/** Organic pearl-white bone. Sheen gives a soft subsurface-like edge light. */
export function pearlMaterial(memory = 1): THREE.MeshPhysicalMaterial {
  const m = memoryStep(memory)
  return cached(`pearl:${m}`, () => {
    const c = grey.clone().lerp(pearl, m)
    return new THREE.MeshPhysicalMaterial({
      color: c,
      roughness: 0.42 + (1 - m) * 0.4,
      metalness: 0,
      sheen: 0.6 * m + 0.1,
      sheenColor: new THREE.Color('#bcd8f0'),
      sheenRoughness: 0.6,
      clearcoat: 0.25 * m,
      clearcoatRoughness: 0.5,
    })
  })
}

/** Brass for plaques, rails and posts. */
export const brassMaterial = (memory = 1) =>
  cached(`brass:${memoryStep(memory)}`, () =>
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(colors.dust).lerp(new THREE.Color(colors.brass), memoryStep(memory)),
      metalness: 0.85,
      roughness: 0.35,
    }),
  )

export const darkMaterial = () =>
  cached('dark', () => new THREE.MeshStandardMaterial({ color: colors.deep, roughness: 0.8, metalness: 0.1 }))

export const velvetMaterial = (tint: string) =>
  cached(`velvet:${tint}`, () =>
    new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.9, sheen: 1, sheenColor: new THREE.Color(tint).multiplyScalar(2), sheenRoughness: 0.4 }),
  )

/** Emissive amber: a living memory, or something to do. */
export const amberMaterial = (strength = 1) =>
  cached(`amber:${strength.toFixed(2)}`, () =>
    new THREE.MeshStandardMaterial({ color: amber, emissive: amber, emissiveIntensity: 2.2 * strength, toneMapped: false }),
  )

export const accentMaterial = (hex: string, strength = 1) =>
  cached(`accent:${hex}:${strength}`, () =>
    new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.2 * strength, toneMapped: false }),
  )

/** Cheap glass: Fresnel rim in a shader, no real transmission. */
const glassVertex = /* glsl */ `
varying vec3 vN;
varying vec3 vV;
varying vec3 vW;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`
const glassFragment = /* glsl */ `
uniform vec3 uColor;
uniform vec3 uRim;
uniform float uOpacity;
uniform float uMemory;
varying vec3 vN;
varying vec3 vV;
varying vec3 vW;
void main() {
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float f = pow(1.0 - abs(dot(n, vV)), 2.6);
  float band = 0.5 + 0.5 * sin(vW.y * 3.0 + vW.x * 0.7);
  vec3 col = mix(uColor * 0.35, uRim, f) + uRim * band * 0.04;
  float grey = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(grey) * 0.7, col, uMemory);
  gl_FragColor = vec4(col, uOpacity * (0.12 + f * 0.88));
}`

export function glassMaterial(memory = 1, opacity = 0.55): THREE.ShaderMaterial {
  const m = memoryStep(memory)
  return cached(`glass:${m}:${opacity}`, () =>
    new THREE.ShaderMaterial({
      vertexShader: glassVertex,
      fragmentShader: glassFragment,
      uniforms: {
        uColor: { value: glassBlue.clone() },
        uRim: { value: new THREE.Color('#bfe2ff') },
        uOpacity: { value: opacity },
        uMemory: { value: m },
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )
}

/** Dark reflective floor (the reflection itself is added by Floor when quality allows). */
export const floorMaterial = (memory = 1) =>
  cached(`floor:${memoryStep(memory)}`, () =>
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0b1424').lerp(new THREE.Color('#1a2230'), 1 - memoryStep(memory)),
      roughness: 0.28,
      metalness: 0.35,
    }),
  )
