// npm run check:scope -- salle-1 : fails if a file outside src/rooms/salle-1-*/ changed compared with main.
import { execSync } from 'node:child_process'

const room = process.argv[2]
const folders = { 'salle-1': 'src/rooms/salle-1-hasard/', 'salle-2': 'src/rooms/salle-2-soupcons/', 'salle-3': 'src/rooms/salle-3-casse-site/' }
const folder = folders[room]
if (!folder) {
  console.error('Usage: npm run check:scope -- salle-1 | salle-2 | salle-3')
  process.exit(2)
}
const sh = (cmd) => execSync(cmd, { encoding: 'utf8' }).split('\n').map((s) => s.trim()).filter(Boolean)
const base = sh('git merge-base main HEAD')[0]
const changed = new Set([
  ...sh(`git diff --name-only ${base}`),
  ...sh('git ls-files --others --exclude-standard'),
])
const outside = [...changed].filter((f) => !f.startsWith(folder))
if (outside.length) {
  console.error(`Files changed outside ${folder}:`)
  outside.forEach((f) => console.error(`  ${f}`))
  console.error('\nAsk the lead for any change in the core, the kit, the museum or package.json.')
  process.exit(1)
}
console.log(`ok: every change is inside ${folder}`)
