# Dernier Croissant

*Le musée des réussites de l’Humanité, 2006–2046*, Nuit de l’Info 2026.
You visited a museum in 2046. Back in 2026, the memory of that visit is going. This site is that memory: Selma's voice, nine rooms, a 20-watt lamp, the Grand Oubli, then dawn. Story and look: `docs/DIRECTION.md`.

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
| `/` | the museum (façade, hall, doors) |
| `/salle/1` `/salle/2` `/salle/3` | the three trial rooms |
| `/memoire/hasards-heureux` `/memoire/vie-connectee` `/memoire/piece-vide` `/memoire/vingt-watts` `/memoire/chaise-2100` `/memoire/chambre-forte` | the six memory rooms (old `/passe/N` and `/futur/N` redirect) |
| `/plan` | the whole museum without 3D (opens automatically without WebGL) |
| `/credits` | credits and sources |
| `/dev`, `/dev/kit`, `/dev/salle/N` | team pages (separate saved data) |
| `/?jury=1` | every door open, saved progress untouched, no Grand Oubli |
| `/?capture=first-frame` | first frame, no interface, no movement (for the intro video) |

## Who does what

| Folder | Owner |
|---|---|
| `src/core`, `src/kit`, `src/museum`, `src/content`, `api`, `package.json` | the lead |
| `src/rooms/salle-1-hasard/` | team 1, Le Salon de la Roulette, défi CGI « All in sur l’expérience utilisateur » |
| `src/rooms/salle-2-soupcons/` | team 2, Le Poste de Contrôle, défi Deliwrapp « To IA or not to BE » |
| `src/rooms/salle-3-casse-site/` | team 3, L’Atelier de Casse, défi Capgemini « Casse-site » |

Start here: `docs/TEAM-START.md`. Contract: `docs/CONTRACT.md`. Story, plan and look: `docs/DIRECTION.md` and `docs/CINEMA.md`.
Each team works on `team/salle-N`, edits only its folder (`npm run check:scope -- salle-N`), merges to `main` early and often.

## Deploy (Vercel)

1. Import the GitHub repository in Vercel (framework: Vite). `vercel.json` already rewrites every page address to the app and keeps `/api/ai` as a function.
2. Settings → Environment Variables: `ANTHROPIC_API_KEY` (server only). Optional: `ALLOWED_ORIGINS`, `AI_MODEL`.
3. **Spending limit:** in the Anthropic Console, Settings → Limits, set a monthly spend limit for the key's workspace (for example 10 $). The per-visitor limit in `api/ai.ts` lives in the memory of one function instance and is not reliable on its own.
4. Without a key, or over the limit, the game keeps working with the scripted version.

Voices: drop `public/voices/<line-id>.mp3` (recording sheet: `docs/VOIX.md`). Intro: `public/video/intro.mp4`. Both are optional.

## Challenges

National subject 2026 (« Le musée des réussites de l’Humanité ») + CGI « All in sur l’expérience utilisateur » (room 1), Deliwrapp « To IA or not to BE » (room 2), Capgemini « Casse-site » (room 3).
Status of every required element: `docs/CHALLENGES.md`.
