# Dernier Croissant: rules for every Claude session

A game-style museum website for La Nuit de l'Info 2026 (deadline Friday 4 December, 08:01).
The site is the visitor's **memory** of a museum visited in 2046. Guide: Selma. The lamp of 20 W. The Grand Oubli, then dawn.

## Read first, in this order
1. `docs/DIRECTION.md`: the single truth for story, plan, look, writing. If anything disagrees with it, it wins.
2. `docs/CINEMA.md`: shot by shot, how each space must look and move.
3. `docs/CONTRACT.md`: the room contract for the teams (v1.1).
4. `reference/subject.txt` and `reference/defis/*`: the official texts. `reference/concept-brief.txt`: the concept.
5. `docs/VOIX.md` (Selma's script), `docs/TODO-FACTS.md` (facts not confirmed: never on a wall), `docs/DECISIONS.md`.
6. `prompts/`: the work plan of the night, in order. `prompts/README.md` says what to cut if late.

## Quality gate (end of every prompt, DIRECTION §9)
1. `npm run check` passes.
2. `npm run shots`, then **look at every picture** at 1600×900 and 390×844: portfolio quality? which room, where to look, with the text covered? anything from the banned list, floating, clipping, z-fighting, stretched, plastic?
3. Fix the worst thing, shoot again. Three rounds at most, then write what is left in `docs/RESTE.md`.
4. Walk the path in the running site with the keyboard only. No console error.
5. Commit and push with the message the prompt gives.

## Git
`git pull --rebase`, commit everything, `git push` to `main` (the lead) or to your branch (teams, then a pull request). Never force-push `main`.

## Stack
Vite 6, React 19, TypeScript, React Three Fiber 9, drei 10, zustand 5. Node 20. Hosted on Vercel (`api/ai.ts` is the only server code).

## Where things live
- `src/core/` store, unlock logic (`progress.ts`, v2), routes, quiz, audio, voices (`speak.ts`), AI client, settings. Only the core writes progress.
- `src/kit/` the only shared library: 3D parts, interface parts, hooks, design values (`tokens.ts`). One import: `from '../../kit'`.
- `src/museum/` hall, camera, rooms, overlays, finale. Built from the kit.
- `src/content/` every text, date, source of the rooms (`rooms.ts`) and Selma's lines (`voices.json`). Change content here, never in a component.
- `src/rooms/salle-*/` team folders (`salle-1-hasard`, `salle-2-soupcons`, `salle-3-casse-site`). `src/rooms/centrepieces/` placeholder objects of the memory rooms.

## Rules
- Use the kit first. Before creating anything, search `src/kit/index.ts` and `/dev/kit`. If something close exists, add an option. Never copy a component, material, colour value or text.
- Visitor text is French with correct accents and French typography. Code, comments and docs are English. No em dashes, no exclamation marks in system text, no emoji.
- Real facts (2006–2026) carry « Archives » and a source; fiction (2026–2046) carries « Souvenir de 2046 ». No invented facts about real people.
- Screen readers get the real text, never the scrambled one. Exit, settings and skip buttons never glitch (`.no-glitch`).
- No passwords or keys in the code. The AI key is the server variable `ANTHROPIC_API_KEY`.
- No new package without the lead; write the reason in `docs/DECISIONS.md`.
- Teams edit only their own folder (`npm run check:scope -- salle-1`).

## Kit at a glance
3D: Arch, Door, Crescent, Pedestal, Bench, GlassCase, Plaque, RopeBarrier, Instanced, Spotlight, Floor, Visitor, Portrait, Dust, Stage, NeuronVault.
Interface: Button, Panel, Label, MoonIcon, MoonProgress, Timer, MemoryText, Ticket, VanillaProject.
Hooks: useRoom, useMemoryLevel, useSound, useInterval. Effects: glitch('trace' | 'alerte').
