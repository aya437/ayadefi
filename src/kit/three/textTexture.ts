// Engraved text drawn on a canvas: plaques, signs, labels in 3D. Uses the hosted fonts.
import * as THREE from 'three'
import { colors, fonts } from '../tokens'

export interface TextTextureOptions {
  title: string
  text?: string
  width?: number
  height?: number
  color?: string
  background?: string | null
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const out: string[] = []
  for (const para of text.split('\n')) {
    let line = ''
    for (const word of para.split(' ')) {
      const test = line ? `${line} ${word}` : word
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line)
        line = word
      } else line = test
    }
    out.push(line)
  }
  return out
}

export function textTexture({ title, text = '', width = 512, height = 320, color = '#2a1c0c', background = null }: TextTextureOptions) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const ctx = c.getContext('2d')!
  if (background) {
    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)
  }
  const pad = width * 0.07
  ctx.fillStyle = color
  ctx.textBaseline = 'top'
  ctx.font = `${Math.round(width * 0.075)}px ${fonts.title}`
  let y = pad
  for (const l of wrap(ctx, title, width - pad * 2)) {
    ctx.fillText(l, pad, y)
    y += width * 0.09
  }
  ctx.font = `${Math.round(width * 0.045)}px ${fonts.body}`
  y += width * 0.02
  for (const l of wrap(ctx, text, width - pad * 2)) {
    if (y > height - pad) break
    ctx.fillText(l, pad, y)
    y += width * 0.06
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export const signColors = { ink: colors.night, brass: colors.brass }
