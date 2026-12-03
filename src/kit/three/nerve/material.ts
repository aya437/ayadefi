// Living matter (matte, bone to deep plum, fine fibres along its length, a little light through it), blending to
// plaster below the museum line, sharing the memory uniform. Impulses glow inside it like a filament under skin.
import * as THREE from 'three'
import { PULSE_GLSL } from './network'
import type { NerveNetwork } from './network'

const NOISE = /* glsl */ `
float lvHash(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float lvNoise(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(lvHash(i), lvHash(i+vec3(1,0,0)), f.x), mix(lvHash(i+vec3(0,1,0)), lvHash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(lvHash(i+vec3(0,0,1)), lvHash(i+vec3(1,0,1)), f.x), mix(lvHash(i+vec3(0,1,1)), lvHash(i+vec3(1,1,1)), f.x), f.y), f.z); }
`

export interface LivingOptions {
  /** height where the museum gives way to living matter */
  museumLine?: number
  bone?: string
  plum?: string
  memory?: number
}

export function livingMaterial(net: NerveNetwork | null, o: LivingOptions = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.82, metalness: 0, vertexColors: true, envMapIntensity: 0.35 })
  const uniforms = {
    uPulseTex: { value: net?.texture ?? null },
    uPulseW: { value: net ? Math.max(1, net.graph.edges.length) : 1 },
    uNerveTime: { value: 0 },
    uReduced: { value: 0 },
    uMemory: { value: o.memory ?? 1 },
    uLine: { value: o.museumLine ?? 3.5 },
    uBone: { value: new THREE.Color(o.bone ?? '#d9cbb8') },
    uPlum: { value: new THREE.Color(o.plum ?? '#4a2a35') },
    uPlaster: { value: new THREE.Color('#ddd5c6') },
  }
  mat.userData.uniforms = uniforms
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms)
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aEdge; attribute float aS; attribute float aLen;
        varying float vEdge; varying float vS; varying float vLen; varying vec3 vLvWorld; varying vec3 vLvView; varying float vLvU;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vEdge = aEdge; vS = aS; vLen = aLen; vLvU = uv.x;
        vec4 lvW = modelMatrix * vec4(transformed, 1.0);
        vLvWorld = lvW.xyz;
        vLvView = normalize(cameraPosition - lvW.xyz);`,
      )
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vEdge; varying float vS; varying float vLen; varying vec3 vLvWorld; varying vec3 vLvView; varying float vLvU;
        uniform float uMemory; uniform float uLine; uniform vec3 uBone; uniform vec3 uPlum; uniform vec3 uPlaster;
        ${NOISE}
        ${PULSE_GLSL}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        // fibres run along the length; tone drifts from pale bone to deep plum, irregularly
        float fib = lvNoise(vec3(vLvU * 40.0, vS * 1.2, vEdge * 3.1));
        float tone = clamp(lvNoise(vLvWorld * 0.45) * 0.9 + (1.0 - min(1.0, vLen * 0.15)) * 0.25, 0.0, 1.0);
        vec3 living = mix(uBone, uPlum, smoothstep(0.15, 0.7, tone)) * (0.8 + 0.3 * fib);
        // below the museum line it is plaster, with no visible border
        float museum = 1.0 - smoothstep(uLine - 1.2, uLine + 0.6, vLvWorld.y + (lvNoise(vLvWorld * 1.7) - 0.5) * 0.8);
        diffuseColor.rgb *= mix(living, uPlaster, museum);
        float lvGrey = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        diffuseColor.rgb = mix(vec3(lvGrey) * vec3(0.8, 0.84, 0.9), diffuseColor.rgb, smoothstep(0.3, 1.0, uMemory));`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        // a little light passes through thin matter at grazing angles
        float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vLvView))), 3.0);
        totalEmissiveRadiance += uBone * rim * 0.035 * uMemory;
        // impulses: light carried inside the fibre
        if (vEdge >= 0.0) totalEmissiveRadiance += nervePulse(vEdge, vS, vLen) * (0.4 + 0.6 * uMemory);`,
      )
  }
  mat.customProgramCacheKey = () => 'dc-living'
  return mat
}
