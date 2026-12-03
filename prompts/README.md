# How to run these prompts

1. Copy this whole `prompts` folder into the root of the `ye-swaya7` repository.
2. Open Claude Code in the repository, strongest model, high effort, edits allowed.
3. For each number, in a **new session** (`/clear` between two prompts), send:

   > Read prompts/01-histoire-et-nettoyage.md and do all of it, to the end, without asking me. Look at your own screenshots before you say it is finished. Commit and push as written.

4. Look at the pictures in `shots/` before starting the next one. If a picture is not beautiful, say exactly what is wrong in one sentence in the same session.

| # | Builds | Time | Who |
|---|---|---|---|
| 01 | New story, texts, data, contract | 35 min | Lead |
| 02 | Camera, light, materials, screenshot tool | 50 min | Lead |
| 03 | First frame, video handoff, entrance | 45 min | Lead |
| 04 | Grand hall and Selma | 45 min | Lead |
| 05 | Paper interface | 40 min | Person B, after 02, beside 03 and 04 |
| 06 | Three trial sets and team briefs | 40 min | Person C, after 02 |
| 07 | Forgetting and refusals | 30 min | Lead |
| 08 · 09 · 10 | The six memory rooms | 50 min each | **Three people at the same time** |
| 11 | Grand Oubli and dawn | 45 min | Lead |
| 12 | Sound | 35 min | Person B |
| 13 | 20 years, languages, treasures | 35 min | Person C, only if time |
| 14 | Final cut, deployment | 60 min | Everyone. **Start it at 06:00, whatever is missing** |

**Parallel work:** one branch per person. The push commands then go to that branch, and the lead merges. Two people never edit the same folder.

**If you are late, cut in this order:** 13, then 12 to air and steps only, then the Hasards heureux and Vie connectée details. Never cut 02, 03, 11 or 14.

**The video:** after prompt 03, take `public/video/premiere-image.png`, use it as the **end frame** of your video, then run `npm run video -- your-video.mp4`.

**The trial teams** can start after 06 from their own folder. Before that they can already build their game as a standalone component.
