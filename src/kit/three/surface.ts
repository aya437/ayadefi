// Real materials (DIRECTION §4): CC0 texture sets at their true size in the world, a little large-scale colour
// variation, darker near the floor, baked AO from vertex colours, and one `memory` uniform: colour leaves,
// then the surface dissolves into fine dust along a noise edge. Created once, cached by set + memory step.
import * as THREE from 'three'
import { memoryStep } from './materials'

export type SurfaceName = 'plaster' | 'terrazzo' | 'walnut' | 'brass' | 'felt' | 'concrete' | 'paper'

interface SetDef {
  /** folder in public/textures, or null for a procedural surface */
  dir: string | null
  /** metres covered by one texture tile */
  size: number
  color: string
  metalness: number
  roughness: number
  normalScale: number
  /** has a colour map (felt and brass are tinted from their normal and roughness only) */
  colorMap: boolean
}

export const SETS: Record<SurfaceName, SetDef> = {
  plaster: { dir: 'plaster', size: 2.2, color: '#e4ddcf', metalness: 0, roughness: 1, normalScale: 0.8, colorMap: true },
  terrazzo: { dir: 'terrazzo', size: 1.6, color: '#5b5a57', metalness: 0, roughness: 1, normalScale: 0.5, colorMap: true },
  walnut: { dir: 'walnut', size: 1.2, color: '#ffffff', metalness: 0, roughness: 1, normalScale: 0.6, colorMap: true },
  brass: { dir: 'brass', size: 0.9, color: '#c9a061', metalness: 1, roughness: 0.6, normalScale: 0.35, colorMap: false },
  felt: { dir: 'felt', size: 0.5, color: '#141312', metalness: 0, roughness: 1, normalScale: 0.7, colorMap: false },
  concrete: { dir: 'concrete', size: 2.4, color: '#9c9a96', metalness: 0, roughness: 1, normalScale: 0.7, colorMap: true },
  paper: { dir: null, size: 1, color: '#e9e3d6', metalness: 0, roughness: 0.92, normalScale: 0, colorMap: false },
}

const loader = typeof document !== 'undefined' ? new THREE.TextureLoader() : null
const texCache = new Map<string, THREE.Texture>()
function tex(dir: string, name: 'col' | 'nor' | 'orm', srgb: boolean) {
  const k = `${dir}/${name}`
  let t = texCache.get(k)
  if (!t && loader) {
    t = loader.load(`/textures/${dir}/${name}.webp`)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
    t.anisotropy = 4
    texCache.set(k, t)
  }
  return t ?? null
}

/** Every texture of the sets, for upload before a space appears (renderer.initTexture). */
export function surfaceTextures(names: SurfaceName[] = Object.keys(SETS) as SurfaceName[]) {
  return names.flatMap((n) => {
    const s = SETS[n]
    if (!s.dir) return []
    return [s.colorMap ? tex(s.dir, 'col', true) : null, tex(s.dir, 'nor', false), tex(s.dir, 'orm', false)].filter(Boolean) as THREE.Texture[]
  })
}

const NOISE = /* glsl */ `
float dcHash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float dcNoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(dcHash(i), dcHash(i+vec3(1,0,0)), f.x), mix(dcHash(i+vec3(0,1,0)), dcHash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(dcHash(i+vec3(0,0,1)), dcHash(i+vec3(1,0,1)), f.x), mix(dcHash(i+vec3(0,1,1)), dcHash(i+vec3(1,1,1)), f.x), f.y), f.z); }
`

export interface SurfaceOptions {
  memory?: number
  /** 'box': world-scale projection on the main axis (default); 'uv': geometry UVs are in metres */
  mapping?: 'box' | 'uv'
  /** multiply the base colour */
  tint?: string
  /** height of the floor for the darkening near it */
  floorY?: number
  /** geometry carries baked AO in vertex colours */
  ao?: boolean
  /** scale the tile size */
  scale?: number
}

const cache = new Map<string, THREE.MeshStandardMaterial>()

export function surface(name: SurfaceName, o: SurfaceOptions = {}): THREE.MeshStandardMaterial {
  const m = memoryStep(o.memory ?? 1)
  const mapping = o.mapping ?? 'box'
  const key = `${name}:${m}:${mapping}:${o.tint ?? ''}:${o.floorY ?? 0}:${o.ao ? 1 : 0}:${o.scale ?? 1}`
  const hit = cache.get(key)
  if (hit) return hit
  const s = SETS[name]
  const size = s.size * (o.scale ?? 1)
  const col = new THREE.Color(s.color)
  if (o.tint) col.multiply(new THREE.Color(o.tint))
  const mat = new THREE.MeshStandardMaterial({ color: col, metalness: s.metalness, roughness: s.roughness, vertexColors: !!o.ao })
  if (s.dir) {
    if (s.colorMap) mat.map = tex(s.dir, 'col', true)
    mat.normalMap = tex(s.dir, 'nor', false)
    mat.normalScale.set(s.normalScale, s.normalScale)
    const orm = tex(s.dir, 'orm', false)
    mat.roughnessMap = orm
    mat.aoMap = orm
    mat.aoMapIntensity = 0.7
  }
  const uniforms = { uMemory: { value: m }, uScale: { value: 1 / size }, uFloorY: { value: o.floorY ?? 0 } }
  mat.userData.uniforms = uniforms
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vDcWorld;\nuniform float uScale;`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec4 dcW = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dcW = instanceMatrix * dcW;
        #endif
        dcW = modelMatrix * dcW;
        vDcWorld = dcW.xyz;
        vec3 dcN = normalize(mat3(modelMatrix) * objectNormal);
        ${
          mapping === 'box'
            ? `vec3 dcA = abs(dcN);
        vec2 dcUv = (dcA.y > dcA.x && dcA.y > dcA.z) ? dcW.xz : (dcA.x > dcA.z ? dcW.zy : dcW.xy);
        dcUv *= uScale;`
            : `vec2 dcUv = uv * uScale;`
        }
        #ifdef USE_MAP
          vMapUv = dcUv;
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = dcUv;
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv = dcUv;
        #endif
        #ifdef USE_AOMAP
          vAoMapUv = dcUv;
        #endif`,
      )
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vDcWorld;\nuniform float uMemory;\nuniform float uFloorY;\n${NOISE}`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // large-scale variation: a wall is never one flat colour
        diffuseColor.rgb *= 0.9 + 0.2 * dcNoise(vDcWorld * 0.35) + 0.05 * dcNoise(vDcWorld * 2.1);
        // darker near the floor: dirt and occlusion
        diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.0, 1.1, vDcWorld.y - uFloorY));
        // memory: colour leaves first...
        float dcGrey = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        diffuseColor.rgb = mix(vec3(dcGrey) * vec3(0.8, 0.85, 0.93), diffuseColor.rgb, smoothstep(0.3, 1.0, uMemory));
        // ...then the surface dissolves into fine dust along a noise edge
        float dcEdge = dcNoise(vDcWorld * 7.0) * 0.6 + dcNoise(vDcWorld * 1.3) * 0.4;
        float dcCut = (0.15 - uMemory) * 2.5;
        if (dcEdge < dcCut) discard;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75, 0.78, 0.85), smoothstep(dcCut + 0.06, dcCut, dcEdge) * step(0.001, dcCut));`,
      )
  }
  mat.customProgramCacheKey = () => `dc-surface:${mapping}`
  cache.set(key, mat)
  return mat
}
