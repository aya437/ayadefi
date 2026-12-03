# Dernier Croissant

*Le musée des réussites de l’Humanité*, Nuit de l’Info 2026.
You explore a museum built inside a mind, at night, and every memory you save gives its light back to the moon.

## Run

```bash
npm install
npm run dev          # http://localhost:5173
npm run check        # types, lint, tests, build, weight limits (must pass before every merge)
```

Node 20 or newer. Local development needs no API key: the AI rooms use their scripted version (« mode hors ligne »).
To test the real AI locally: `npm i -g vercel`, put the key in `.env.local`, run `VITE_USE_AI=1 vercel dev`.

## Links

| Address | What |
|---|---|
| `/` | the map of the mind |
| `/salle/1` `/salle/2` `/salle/3` | the three trial rooms |
| `/passe/1` … `/futur/3` | the six memory rooms |
| `/plan` | the whole museum without 3D (opens automatically without WebGL) |
| `/credits` | credits and sources |
| `/dev`, `/dev/kit`, `/dev/salle/N` | team pages (separate saved data) |
| `/?jury=1` | every door open, saved progress untouched |
| `/?capture=first-frame` | first frame of the map, no interface, no movement (for the intro video) |

## Who does what

| Folder | Owner |
|---|---|
| `src/core`, `src/kit`, `src/museum`, `src/content`, `api`, `package.json` | the lead |
| `src/rooms/salle-1-hasard/` | team 1, défi CGI « All in sur l’expérience utilisateur » |
| `src/rooms/salle-2-soupcons/` | team 2, défi « To IA or not to BE » |
| `src/rooms/salle-3-veilleur/` | team 3, défi BGH « Data Detective » |

Start here: `docs/TEAM-START.md`. Contract: `docs/CONTRACT.md`. Story: `docs/STORY.md`. Design: `docs/DESIGN.md`.
Each team works on `team/salle-N`, edits only its folder (`npm run check:scope -- salle-N`), merges to `main` early and often.

## Deploy (Vercel)

1. Import the GitHub repository in Vercel (framework: Vite). `vercel.json` already rewrites every page address to the app and keeps `/api/ai` as a function.
2. Settings → Environment Variables: `ANTHROPIC_API_KEY` (server only). Optional: `ALLOWED_ORIGINS`, `AI_MODEL`.
3. **Spending limit:** in the Anthropic Console, Settings → Limits, set a monthly spend limit for the key's workspace (for example 10 $). The per-visitor limit in `api/ai.ts` lives in the memory of one function instance and is not reliable on its own.
4. Without a key, or over the limit, the game keeps working with the scripted version.

Voices: drop `public/voices/<line-id>.mp3` (IDs in `src/content/voices.json`). Intro: `public/video/intro.mp4`. Both are optional.

## Challenges

National subject 2026 + CGI, To IA or not to BE, BGH Data Detective, CESI mascot (Lune), Bug dans la matrice.
Status of every required element: `docs/CHALLENGES.md`.

---

**Spoilers.** The seven deliberate incoherences of the « Bug dans la matrice » challenge are described in [`docs/BUGS-MATRICE.md`](docs/BUGS-MATRICE.md). Play first.
