// Weight limits (gzip), run after `vite build`. If a limit is exceeded, reduce the content. Do not raise the limit.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'

const KB = 1024
const LIMITS = { map: 450 * KB, trial: 150 * KB, memory: 30 * KB, roomAssets: 1024 * KB, video: 8 * 1024 * KB }
const dist = 'dist'
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'))
const gz = (file) => gzipSync(readFileSync(join(dist, file))).length
const fmt = (n) => `${(n / KB).toFixed(1)} KB`
let failed = false
const report = (name, size, limit) => {
  const ok = size <= limit
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(36)} ${fmt(size).padStart(10)} / ${fmt(limit)}`)
}

// static closure of a chunk (what loads before anything else)
function closure(key, seen = new Set()) {
  if (seen.has(key)) return seen
  seen.add(key)
  for (const k of manifest[key].imports ?? []) closure(k, seen)
  return seen
}
const entryKey = Object.keys(manifest).find((k) => manifest[k].isEntry)
const mapChunks = closure(entryKey)
report('JavaScript to show the map', [...mapChunks].reduce((a, k) => a + gz(manifest[k].file), 0), LIMITS.map)

for (const [n, dir] of [[1, 'salle-1-hasard'], [2, 'salle-2-soupcons'], [3, 'salle-3-casse-site']]) {
  const key = Object.keys(manifest).find((k) => k.includes(`src/rooms/${dir}/index.ts`))
  if (!key) { console.log(`FAIL room ${n} chunk not found`); failed = true; continue }
  const own = [...closure(key)].filter((k) => !mapChunks.has(k))
  report(`Code of trial room ${n}`, own.reduce((a, k) => a + gz(manifest[k].file), 0), LIMITS.trial)
  const assets = join('src/rooms', dir, 'assets')
  const size = existsSync(assets) ? readdirSync(assets).reduce((a, f) => a + statSync(join(assets, f)).size, 0) : 0
  report(`Assets of trial room ${n}`, size, LIMITS.roomAssets)
}
// the six memory rooms share one component; their unique code is the centrepieces module
const cp = readFileSync('src/rooms/centrepieces/index.tsx')
report('Code of one memory room (average)', gzipSync(cp).length / 6, LIMITS.memory)
const video = 'public/video/intro.mp4'
if (existsSync(video)) report('Intro video', statSync(video).size, LIMITS.video)
if (failed) {
  console.error('\nWeight limit exceeded: reduce the content.')
  process.exit(1)
}
