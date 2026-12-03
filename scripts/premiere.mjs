// npm run premiere-image: the exact first frame (EXT-1, frozen, no interface) at 1920x1080 and 4K,
// written to public/video/premiere-image.png and premiere-image-4k.png. Needs a build (runs one).
import { spawn, execSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

if (!process.argv.includes('--no-build')) execSync('npm run build', { stdio: 'inherit' })
const PORT = 4174
const server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore', shell: process.platform === 'win32' })
const stop = () => { try { process.platform === 'win32' ? execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' }) : server.kill() } catch { /* gone */ } }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}`)).ok) break } catch { /* not yet */ } await wait(500) }
let browser
for (const channel of ['chrome', 'msedge']) {
  try { browser = await chromium.launch({ channel, headless: true, args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=d3d11'] }); break } catch { /* next */ }
}
mkdirSync('public/video', { recursive: true })
for (const [scale, file] of [[1, 'premiere-image.png'], [2, 'premiere-image-4k.png']]) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale })
  await page.goto(`http://127.0.0.1:${PORT}/?capture=first-frame&quality=high`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 40000 })
  await wait(500)
  await page.screenshot({ path: `public/video/${file}` })
  console.log(`public/video/${file}`)
  await page.close()
}
await browser.close()
stop()
process.exit(0)
