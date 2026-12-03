// npm run shots [-- --space hall] [-- --walk hall.home-hall.hall] [-- --no-build]
// Builds, starts the preview server, opens every station in the installed Chrome (or Edge) on the real GPU,
// saves shots/<space>/<station>-<w>x<h>.png, prints draw calls, triangles, textures and frame time,
// and builds one contact sheet per space. Look at the pictures.
import { spawn, execSync } from 'node:child_process'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] ?? true : null }
const onlySpace = opt('space')
const walk = opt('walk')
const SIZES = opt('desktop') ? [[1600, 900]] : [[1600, 900], [390, 844]]
const PORT = 4173
const BASE = `http://127.0.0.1:${PORT}`

if (!args.includes('--no-build')) execSync('npm run build', { stdio: 'inherit' })
const server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore', shell: process.platform === 'win32' })
const stop = () => { try { process.platform === 'win32' ? execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' }) : server.kill() } catch { /* already gone */ } }
process.on('exit', stop)

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE)).ok) break } catch { /* not yet */ } await wait(500) }

let browser
for (const channel of ['chrome', 'msedge']) {
  try {
    browser = await chromium.launch({ channel, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11', '--enable-unsafe-swiftshader'] })
    break
  } catch (e) { console.log(`no ${channel}: ${e.message.split('\n')[0]}`) }
}
if (!browser) { stop(); process.exit(1) }

const urlFor = (space, id) => {
  const q = `station=${space}.${id}&jury=1`
  if (space === 'hall') return `${BASE}/?${q}&entered=1`
  if (space === 'exterior') return `${BASE}/?${q}`
  if (space === 'kit') return `${BASE}/dev/kit?${q}`
  if (space === 'atmosphere') return `${BASE}/dev/atmosphere?${q}`
  if (space === 'axone') return `${BASE}/dev/camera/axone?${q}`
  if (space.startsWith('salle')) return `${BASE}/salle/${space.slice(-1)}?${q}`
  const slugs = { 'passe-1': 'hasards-heureux', 'futur-1': 'vie-connectee', 'passe-2': 'piece-vide', 'futur-2': 'vingt-watts', 'passe-3': 'chaise-2100', 'futur-3': 'chambre-forte' }
  return `${BASE}/memoire/${slugs[space]}?${q}`
}

async function open(page, url) {
  const errors = []
  page.removeAllListeners('console')
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(url, { waitUntil: 'load' })
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => errors.push('timeout: __ready never came'))
  return errors
}

async function stats(page) {
  return page.evaluate(async () => {
    const gl = window.__gl
    // count the whole frame (every composer pass), not only the last render call
    gl.info.autoReset = false
    await new Promise((r) => requestAnimationFrame(r))
    gl.info.reset()
    await new Promise((r) => requestAnimationFrame(r))
    const calls = gl.info.render.calls
    const triangles = gl.info.render.triangles
    gl.info.autoReset = true
    const t0 = performance.now()
    let n = 0
    await new Promise((r) => { const f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : r() }; requestAnimationFrame(f) })
    const ctx = gl.getContext()
    const dbg = ctx.getExtension('WEBGL_debug_renderer_info')
    return {
      calls, triangles, textures: gl.info.memory.textures,
      ms: +((performance.now() - t0) / n).toFixed(1), gpu: dbg ? ctx.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '?',
    }
  })
}

async function sheet(page, space, files) {
  const imgs = files.map((f) => `<figure><img src="data:image/png;base64,${readFileSync(f).toString('base64')}"><figcaption>${f.split('/').pop()}</figcaption></figure>`).join('')
  await page.setViewportSize({ width: 1800, height: 1000 })
  await page.setContent(`<style>body{margin:0;background:#111;color:#ccc;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:6px;padding:6px}figure{margin:0}img{height:300px;display:block}</style>${imgs}`)
  await page.screenshot({ path: `shots/${space}/_sheet.png`, fullPage: true })
}

const page = await browser.newPage({ viewport: { width: 1600, height: 900 } })
await open(page, urlFor('hall', 'home'))
const all = await page.evaluate(() => window.__shots)
let failed = false

if (walk) {
  const [a, b] = walk.split('-')
  const [space, from] = a.split('.')
  const to = b.split('.')[1]
  mkdirSync(`shots/${space}`, { recursive: true })
  await open(page, urlFor(space, from))
  const files = []
  const dur = await page.evaluate((to) => { const c = window.__cam.getState(); c.set({ frozen: false }); c.goTo(to); return c.walk ? c.walk.duration : 0 }, to)
  for (let i = 0; i < 12; i++) {
    const f = `shots/${space}/walk-${from}-${to}-${String(i).padStart(2, '0')}.png`
    await page.screenshot({ path: f })
    files.push(f)
    await wait((dur * 1000) / 11)
  }
  await sheet(page, space, files)
  console.log(`walk ${walk}: ${dur.toFixed(1)} s, 12 frames, sheet shots/${space}/_sheet.png`)
} else {
  for (const [space, ids] of Object.entries(all)) {
    if (onlySpace && space !== onlySpace) continue
    mkdirSync(`shots/${space}`, { recursive: true })
    const files = []
    for (const id of ids) {
      for (const [w, h] of SIZES) {
        await page.setViewportSize({ width: w, height: h })
        const errors = await open(page, urlFor(space, id))
        const f = `shots/${space}/${id}-${w}x${h}.png`
        await page.screenshot({ path: f })
        files.push(f)
        const s = w === 1600 ? await stats(page) : null
        if (errors.length) failed = true
        console.log(`${space}.${id} ${w}x${h}${s ? `  calls ${s.calls}  tris ${(s.triangles / 1000).toFixed(0)}k  tex ${s.textures}  ${s.ms} ms/frame  [${s.gpu}]` : ''}${errors.length ? `  ERRORS: ${errors.slice(0, 3).join(' | ')}` : ''}`)
      }
    }
    await sheet(page, space, files)
  }
}
await browser.close()
stop()
writeFileSync('shots/.done', new Date().toISOString())
process.exit(failed ? 1 : 0)
