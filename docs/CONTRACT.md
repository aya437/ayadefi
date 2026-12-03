# Room contract v1.1

Never break this. New things may only be added as optional. Additions of v1.1 (prompt 01, new story) are marked.

```ts
interface RoomContext {
  roomId: 'salle-1' | 'salle-2' | 'salle-3'
  unlock: 0 | 1                                   // read only
  level: 'facile' | 'moyen' | 'difficile'
  settings: { reducedMotion: boolean; sound: boolean; timer: boolean; quality: 'low' | 'medium' | 'high' }
  complete(result?: { score?: number; note?: string }): void // v1.1 result optional; trial won: the core sets 0 to 1
  speak(id: string): Promise<void>                // a recorded line from voices.json
  say(text: string, speaker?: string): Promise<void> // an extra line, as text only
  glitch(scene: 'trace' | 'alerte'): void         // the shared memory effects
  askAI<T>(task: 'croupier' | 'inspecteur', input: unknown): Promise<T> // checked answer, scripted fallback
  exit(): void                                    // back to the hall
}
```

Changes from the brief, decided before the first commit:
- `speak` and `say` return a Promise that resolves when the line ends or is skipped, so you can chain lines. Ignoring it is fine.
- `say` takes an optional speaker name (default « Selma »), used by the inspector.

## What your folder exports

`src/rooms/salle-N-*/index.ts` exports a `TrialRoomModule`:

```ts
{ config: RoomConfig, Scene, Project, quiz? }
```

| Export | What it is |
|---|---|
| `config` (`room.config.ts`) | accent, spawn, free settings per level, tutorial (3 steps max, 20 s), voices to preload. v1.1: `stage: { surface: 'table' \| 'desk' \| 'wall', safeArea: { top, right, bottom, left } }` (screen insets, fractions of the viewport) and `quiz?: boolean` (default false) |
| `Scene` (`Scene.tsx`) | 3D set rendered inside `TrialRoom` (the vault, floor, light and exit are already there). Receives `{ ctx }`. |
| `Project` (`Project.tsx`) | your project, an HTML layer over the stage. Receives `{ ctx }`. Also used as is by `/plan` (no 3D). |
| `quiz` (`quiz.ts`) | v1.1 optional, played only when `config.quiz` is true. `facile` ≥ 3, `moyen` ≥ 4, `difficile` ≥ 5 questions. `answer` = index of the right choice. Order and choices are shuffled by the core. |

Plain JavaScript instead of React:

```tsx
import { VanillaProject, type ProjectProps } from '../../kit'
const mount = (el: HTMLElement, ctx) => { el.innerHTML = '<button>Fini</button>'; el.querySelector('button')!.onclick = () => ctx.complete(); return () => { el.innerHTML = '' } }
export default function Project({ ctx }: ProjectProps) { return <VanillaProject mount={mount} ctx={ctx} /> }
```

## Rules the core guarantees

- `complete()` sets the value from 0 to 1 and plays the unlock (if `config.quiz` is true, only after the quiz is passed). Calling it twice changes nothing. Trial 3 also gives the visitor the 20 W lamp.
- Your room loads only when the visitor goes in, inside an error boundary: if it throws, the museum shows « Salle en restauration » and a way out.
- When the visitor leaves, your components unmount: clean your timers, listeners and sounds in `useEffect` returns. Shared geometries and materials from the kit are cached, do not dispose them.
- `askAI` never throws for valid input: without key, on error or over the limit it returns the scripted version and shows « mode hors ligne ».

## askAI tasks

`croupier` (v1.1, replaces the card game of the first story) input `{ level, spin: 0..999, hintStage: 0..3, lastBet: string | null, outcome: string | null, actionDone, clue?: string (≤ 200) }` → `{ remark, hint: string | null }`.
Server and client rule: `hint` is always `null` on `difficile` and when `hintStage` is 0. Send the clue, never the hidden action: the AI never knows it, so it cannot reveal it.

`inspecteur` input `{ limit: 5..8, answers: [{ question, answer (≤ 400 chars), ms | null, pasted | null }] }` →
`{ reply, question | null, suspicion 0..100, reason, contradiction, tooPerfect, clue, verdict | null }`.
`verdict` (on the last answer): `{ kind: 'human' | 'ai' | 'unsure', percent, reasons: [3], doubt }`. The character is Inspecteur Turing-46. **Any verdict passes the trial.**

## Kit parts

3D: `Arch Door Crescent Pedestal Bench GlassCase Plaque RopeBarrier Instanced Spotlight Floor Visitor Portrait Dust Stage NeuronVault`
Materials: `pearlMaterial glassMaterial brassMaterial amberMaterial accentMaterial darkMaterial velvetMaterial floorMaterial`
Geometry: `archFrameGeometry archPanelGeometry crescentGeometry latheGeometry tubeGeometry taperedTubeGeometry roundedSlabGeometry textTexture`
Interface: `Button Panel Label MoonIcon MoonProgress Timer MemoryText Ticket VanillaProject`
Hooks and effects: `useRoom useMemoryLevel useSound useInterval glitch playGlitch forgetText`
Design values: `colors branchAccent fonts timing`

All live at `/dev/kit`.
