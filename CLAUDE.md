# Dernier Croissant: rules for every Claude session

A game-style museum website for La Nuit de l'Info 2026 (deadline Friday 4 December, 08:01).
Read first: `docs/STORY.md`, `docs/DESIGN.md`, `docs/CONTRACT.md`. The official subject is `reference/subject.txt`.

## Stack
Vite 6, React 19, TypeScript, React Three Fiber 9, drei 10, zustand 5. Node 20. Hosted on Vercel (`api/ai.ts` is the only server code).

## Where things live
- `src/core/` store, unlock logic (`progress.ts`), routes, quiz, audio, voices (`speak.ts`), AI client, settings. Only the core writes progress.
- `src/kit/` the only shared library: 3D parts, interface parts, hooks, design values (`tokens.ts`). One import: `from '../../kit'`.
- `src/museum/` map, camera, rooms, overlays, quiz, finale. Built from the kit.
- `src/content/` every text, date, source and colour of the rooms. Change content here, never in a component.
- `src/rooms/salle-*/` team folders. `src/rooms/centrepieces/` the unique object of each memory room.

## Rules
- Use the kit first. Before creating anything, search `src/kit/index.ts` and `/dev/kit`. If something close exists, add an option. Ask the lead if something is missing. Never copy a component, material, colour value or text.
- Visitor text is French with correct accents. Code, comments and docs are English.
- Screen readers get the real text, never the scrambled one. Exit, settings and skip buttons never glitch (`.no-glitch`).
- No passwords or keys in the code. The AI key is the server variable `ANTHROPIC_API_KEY`.
- No new package without the lead; write the reason in `docs/DECISIONS.md`.
- `npm run check` (types, lint, tests, build, weight limits) must pass before every merge.
- Teams edit only their own folder (`npm run check:scope -- salle-1`).

## Kit at a glance
3D: Arch, Door, Crescent, Pedestal, Bench, GlassCase, Plaque, RopeBarrier, Instanced, Spotlight, Floor, Visitor, Portrait, Dust, Stage, NeuronVault.
Interface: Button, Panel, Label, MoonIcon, MoonProgress, Timer, MemoryText, Ticket, VanillaProject.
Hooks: useRoom, useMemoryLevel, useSound, useInterval. Effects: glitch('trace' | 'alerte').
