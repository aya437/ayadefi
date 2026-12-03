// npm run video -- <file>: makes public/video/intro.mp4 from the film: 1920x1080, H.264, yuv420p, bt709,
// 30 fps, fast start, at most 8 MB, and dissolves its last 15 frames into premiere-image.png so the film
// always lands exactly on the first frame of the world. Also writes public/video/poster.jpg. Needs ffmpeg.
import { execFileSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'

const src = process.argv[2]
if (!src || !existsSync(src)) { console.error('Usage: npm run video -- <file.mp4>'); process.exit(2) }
if (!existsSync('public/video/premiere-image.png')) { console.error('Run npm run premiere-image first.'); process.exit(2) }
const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], { encoding: 'utf8' }))
const fade = 0.5 // 15 frames at 30 fps
const scale = 'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,format=yuv420p'
const filter = `[0:v]${scale}[v];[1:v]${scale},trim=duration=${fade + 0.1}[still];[v][still]xfade=transition=fade:duration=${fade}:offset=${(dur - fade).toFixed(3)}[out]`
let crf = 23
for (;;) {
  execFileSync('ffmpeg', ['-y', '-i', src, '-loop', '1', '-i', 'public/video/premiere-image.png', '-filter_complex', filter, '-map', '[out]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-t', String(dur), 'public/video/intro.mp4'], { stdio: 'inherit' })
  const mb = statSync('public/video/intro.mp4').size / 1e6
  console.log(`intro.mp4: ${mb.toFixed(1)} MB at crf ${crf}`)
  if (mb <= 8 || crf >= 34) break
  crf += 3
}
execFileSync('ffmpeg', ['-y', '-sseof', '-0.1', '-i', 'public/video/intro.mp4', '-frames:v', '1', '-q:v', '3', 'public/video/poster.jpg'], { stdio: 'inherit' })
