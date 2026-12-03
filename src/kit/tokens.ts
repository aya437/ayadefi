// The single file of design values. CSS variables are generated from it at boot (applyTokens),
// and the 3D materials read the same values. Never write a colour anywhere else.

export const colors = {
  night: '#070D18',
  deep: '#0E1A2D',
  glass: '#5FA8DC',
  pearl: '#E6E4DF',
  amber: '#FFB95A',
  ink: '#C9D3E0',
  muted: '#8A9AB2',
  line: '#24344F',
  forgotten: '#7B8796',
  dust: '#5A6574',
  coral: '#F08A76',
  sea: '#5CC3A6',
  violet: '#B9A8EA',
  brass: '#C8A266',
  velvet: '#2A0F1A',
} as const

export type ColorName = keyof typeof colors

export const branchAccent = { 1: colors.coral, 2: colors.sea, 3: colors.violet } as const

export const fonts = {
  title: "'Young Serif', Georgia, serif",
  body: "'Atkinson Hyperlegible', system-ui, sans-serif",
} as const

export const timing = {
  flight: 1400,
  crossfade: 600,
  refusFirst: 6000,
  refusAgain: 2000,
  unlockMax: 6000,
} as const

export function applyTokens(root: HTMLElement = document.documentElement) {
  for (const [k, v] of Object.entries(colors)) root.style.setProperty(`--${k}`, v)
  root.style.setProperty('--font-title', fonts.title)
  root.style.setProperty('--font-body', fonts.body)
}
