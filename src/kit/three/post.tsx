// Post-processing: restrained bloom + the one MemoryGlitch shader pass. One composer for the whole site.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { useUi } from '../../core/ui'

const SCENES = { trace: 0, refus: 1, alerte: 2, 'grand-oubli': 3 } as const

/** A memory failing, not a broken television: smears like wet paint, drifting frames, lost colour, points. */
const GlitchShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uIntensity: { value: 0 },
    uScene: { value: 0 },
    uTime: { value: 0 },
    uForgotten: { value: 0 },
    uDawn: { value: 0 },
    uGrain: { value: 1 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uIntensity; uniform float uScene; uniform float uTime; uniform float uForgotten; uniform float uDawn; uniform float uGrain;
    varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
    void main(){
      float k = uIntensity;
      vec2 uv = vUv;
      // slow frame drift (a frame that freezes and slides)
      uv += vec2(sin(uTime*0.7), cos(uTime*0.5)) * 0.004 * k;
      // wet paint: horizontal bands pulled sideways, slowly
      float band = step(0.72, noise(vec2(uv.y * 9.0, floor(uTime * 1.5))));
      uv.x -= band * k * 0.05 * noise(vec2(uv.y * 40.0, uTime * 0.3));
      vec4 c = texture2D(tDiffuse, uv);
      // points of light: the image dissolves into a dot grid where memory fails
      vec2 grid = fract(vUv * vec2(160.0, 90.0)) - 0.5;
      float dots = smoothstep(0.32, 0.18, length(grid));
      float lost = smoothstep(0.35, 0.95, noise(vUv * 3.0 + uTime * 0.05)) * k * (uScene > 0.5 ? 1.0 : 0.4);
      vec3 dotted = c.rgb * dots * 1.4;
      c.rgb = mix(c.rgb, dotted, lost);
      // colour leaves; forgotten = grey-blue and dusty
      float g = dot(c.rgb, vec3(0.299, 0.587, 0.114));
      vec3 dusty = vec3(g) * vec3(0.82, 0.88, 0.98);
      float desat = clamp(uForgotten * 0.85 + k * (uScene > 2.5 ? 0.9 : 0.5), 0.0, 1.0);
      c.rgb = mix(c.rgb, dusty, desat);
      // alerte: a slow cold wave, never a flash
      if (uScene > 1.5 && uScene < 2.5) c.rgb = mix(c.rgb, c.rgb * vec3(0.75, 0.85, 1.1), k * (0.5 + 0.5 * sin(uTime * 2.0 - length(vUv - 0.5) * 10.0)));
      // light dies at the edges: a 12 % vignette, more when memory fails
      float vig = smoothstep(0.95, 0.25, length((vUv - 0.5) * vec2(1.0, 0.85)));
      c.rgb *= mix(1.0, vig, 0.12 + 0.5 * k);
      // fine film grain, 2 %, stronger in the forgotten museum
      c.rgb += (hash(vUv * 900.0 + fract(uTime * 7.0)) - 0.5) * (0.02 + 0.03 * (uForgotten + k)) * (0.4 + c.rgb) * uGrain;
      // sunrise: warmth spreads from the bottom
      c.rgb += vec3(1.0, 0.62, 0.35) * uDawn * 0.25 * smoothstep(0.9, 0.0, vUv.y);
      gl_FragColor = c;
    }`,
}

export interface PostProps {
  quality: 'low' | 'medium' | 'high'
  /** grey-blue dusty world (the Grand Oubli) 0..1 */
  forgotten?: number
  dawn?: number
  frozen?: boolean
}

/** Image-based lighting generated in code (no HDR download). */
export function CodeEnvironment({ intensity = 0.35 }: { intensity?: number }) {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    scene.environmentIntensity = intensity
    return () => {
      scene.environment = null
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene, intensity])
  return null
}

export function Post({ quality, forgotten = 0, dawn = 0, frozen = false }: PostProps) {
  const { gl, scene, camera, size } = useThree()
  const { composer, bloom, glitch } = useMemo(() => {
    const composer = new EffectComposer(gl)
    composer.addPass(new RenderPass(scene, camera))
    // bloom only above real lamp brightness: the target is half-float linear light, a lit wall stays below 1
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.55, 0.6, 1.0)
    composer.addPass(bloom)
    const glitch = new ShaderPass(GlitchShader)
    composer.addPass(glitch)
    composer.addPass(new OutputPass())
    return { composer, bloom, glitch }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera])
  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio())
    composer.setSize(size.width, size.height)
  }, [composer, gl, size])
  useEffect(() => () => composer.dispose(), [composer])
  useEffect(() => {
    bloom.enabled = quality !== 'low'
    bloom.resolution.set(size.width / (quality === 'high' ? 1 : 2), size.height / (quality === 'high' ? 1 : 2))
  }, [bloom, quality, size])
  useFrame((_, dt) => {
    const g = useUi.getState().glitch
    const u = glitch.uniforms
    if (!frozen) u.uTime.value += dt
    u.uGrain.value = frozen ? 0 : 1
    u.uIntensity.value = g ? g.intensity : 0
    u.uScene.value = g ? SCENES[g.scene] : 0
    u.uForgotten.value += (forgotten - u.uForgotten.value) * Math.min(1, dt * 1.5)
    u.uDawn.value += (dawn - u.uDawn.value) * Math.min(1, dt * 0.5)
    composer.render(dt)
  }, 1)
  return null
}
