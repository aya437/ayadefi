# Room 1: Le Salon de la Roulette (CGI, All in sur l’expérience utilisateur)

You work **only in this folder** (`src/rooms/salle-1-hasard/`). Everything else is read-only for you.
Read, in order: `BRIEF.md` (the challenge and the concept), `../../../docs/CONTRACT.md` (the room contract), `../../../docs/DIRECTION.md` (story, look, writing rules).

## Files
- `Project.tsx`: build the project here. It receives `{ ctx }`. Call `ctx.complete({ score?, note? })` when the trial is won: the core sets the value to 1 and plays the unlock.
- `Scene.tsx`: the 3D set (the lead builds the film set in prompt 06; add only small things with kit parts).
- `room.config.ts`: tutorial (≤ 20 s), level settings, voices to preload, `stage` (surface and safe area of the screen).
- `quiz.ts`: optional final quiz, **off by default** (`quiz: true` in the config turns it on). Must stay valid: `npm test`.
- `assets/`: your files (≤ 1 MB in total, WebP/AVIF images).

## Use the kit first
`import { Button, Panel, Plaque, ... } from '../../kit'`. Browse `/dev/kit`. If something is missing, ask the lead: do not edit `src/kit`, `src/core`, `src/museum`, `api` or `package.json`.

## Test
- `npm run dev`, then `/dev/salle/1`: the room alone with a toolbar (level, value 0/1, reset). Separate saved data.
- `/salle/1` in the real museum, `/?jury=1` opens every door.
- Before merging: `npm run check` and `npm run check:scope -- salle-1`.
- Git: `git pull --rebase`, commit, push to your branch, open a pull request to `main`.

## Definition of done
- Every required element of the challenge (checklist in BRIEF.md) works and is visible.
- Three levels behave differently; read `ctx.level` every time (the visitor can change it).
- Keyboard works, focus is visible, text is French with accents, nothing depends on sound alone.
- Stay inside `stage.safeArea`. No modal, no pill button, no glass panel, no emoji (DIRECTION §5).
- Leaving the room cleans timers, listeners and sounds. The room never blocks: the way back to the hall is always there.
- Code of the room ≤ 150 KB compressed (`npm run check`).
