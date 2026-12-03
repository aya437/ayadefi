# Room 1: Le Cabinet du Hasard (CGI, All in sur l'expérience utilisateur)

You work **only in this folder** (`src/rooms/salle-1-hasard/`). Everything else is read-only for you.
Read, in order: `BRIEF.md` (the challenge and the concept), `../../../docs/CONTRACT.md` (the room contract), `../../../docs/DESIGN.md`.

## Files
- `Project.tsx`: build the project here. It receives `{ ctx }`. Call `ctx.complete()` when the trial is finished: the core opens the final quiz and sets the value to 1.
- `Scene.tsx`: the 3D set (already furnished and lit). Change it with kit parts.
- `quiz.ts`: the final quiz (facile ≥ 3, moyen ≥ 4, difficile ≥ 5 questions). Must stay valid: `npm test`.
- `room.config.ts`: accent, tutorial (≤ 20 s), level settings, voices to preload.
- `assets/`: your files (≤ 1 MB in total, WebP/AVIF images).

## Use the kit first
`import { Button, Panel, Plaque, GlassCase, ... } from '../../kit'`. Browse `/dev/kit`. If something is missing, ask the lead: do not edit `src/kit`, `src/core`, `src/museum`, `api` or `package.json`.

## Test
- `npm run dev`, then `/dev/salle/1`: the room alone with a toolbar (level, value 0/1, test the quiz, reset). Separate saved data.
- `/salle/1` in the real museum, `/?jury=1` opens every door.
- Before merging: `npm run check` and `npm run check:scope -- salle-1`.

## Definition of done
- Every required element of the challenge (checklist in BRIEF.md) works and is visible.
- Three levels behave differently. The tutorial is 20 seconds at most and comes back with "?".
- Keyboard works, focus is visible, text is French with accents, nothing depends on sound alone.
- Leaving the room cleans timers, listeners and sounds. The room never blocks: "Retour au plan" is always there.
- Code of the room ≤ 150 KB compressed (`npm run check`).
