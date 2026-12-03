# Prompt 01: new story, new room map, clean base

You are the lead engineer of a top studio finishing a game-style museum website tonight (deadline Friday 08:01). The repo already works but carries an **old story and a generic interface**. In this prompt you change the ground: story, data, docs, contract. No visual work yet.

**Read in full, in this order:** `prompts/DIRECTION.md`, `prompts/CINEMA.md`, `prompts/reference/concept-brief.txt`, `prompts/reference/subject.txt`, then `CLAUDE.md`, `docs/CONTRACT.md`, `src/core/*`, `src/content/*`, `src/museum/story.ts`, `src/museum/unlock.ts`.

## Do
1. **Docs.** Copy `DIRECTION.md` and `CINEMA.md` to `docs/`. From now on they are the truth. Delete `docs/STORY.md`, `docs/DESIGN.md`, `docs/BUGS-MATRICE.md` after moving anything still valid. Rewrite the top of `CLAUDE.md`: read order, the quality gate of DIRECTION §9, the git rule below. Move the reference pack into `reference/` and remove the old challenge and voice files that no longer apply.
2. **Remove the old story completely:** the mascot Lune, the Veilleur and its proof, Data Detective, reCAPTCHA, « Quelque chose cloche » bugs, the doubt register, shards, the oubli index. Search for every leftover (`grep -ri "lune\|veilleur\|reCAPTCHA\|carnet de bugs"`), in code, CSS, tests, texts, credits and README. The moon as a *symbol* stays. Keep the good machinery: unlock logic, `speak`/`say`, glitch director, quiz, audio, error boundary, `/plan`, dev pages.
3. **Rooms data.** Rewrite `src/content/rooms.ts` for the nine rooms of DIRECTION §2. Keep the internal IDs. New titles, paths, redirects from the old addresses. Type `MemoryRoom` content as: `archives: Cartel[]`, `futur: Cartel[]`, `people`, `interaction`, `oneLine` (what Selma says at the door), `recall` (question for the finale, with accepted ideas and 3 choices), `actionCard` (for the letter), `sources`. A `Cartel` is `{ id, title, who, year, text, mark: 'Archives' | 'Souvenir de 2046', source? }`.
   **Write all the French texts now**, for all six memory rooms, from the concept brief, following DIRECTION §6. This is the heart of the site: rewrite each until it could be said aloud. Check every real date, name and figure on the web against a primary source and store the link. Anything you cannot confirm goes to `docs/TODO-FACTS.md` and not in the text. Respect every "Jury watch-out" of the brief.
4. **Selma's script.** Rewrite `src/content/voices.json`: entrance, desk, each door, each room (arrival, one line at the exhibit, leaving), refusals, level changes, the Grand Oubli, recalls, vault, dawn. At most 90 lines, most under 14 words. Export `docs/VOIX.md`: a numbered recording sheet with the tone of each line, ready to be read in a microphone.
5. **Progress v2.** New storage key, safe migration (an old save restarts cleanly). Fields: values, visited, level, fading (`normale | lente | arretee`), pass (free visit), finale, lampFound, lampPlaced, recalls, letter (text ≤ 280, card, name, date), language, heard, refused, arrivedAt. The lamp is found when trial 3 is completed. Keep the reset pure and real data untouched in the forgotten state. Update and extend the tests.
6. **Trials.** `git mv src/rooms/salle-3-veilleur src/rooms/salle-3-casse-site` and fix loaders and scripts. Extend the contract **by addition only**:
   - `complete(result?: { score?: number; note?: string })`
   - AI task `croupier`: input `{ level, spin, hintStage: 0..3, lastBet, outcome, actionDone }`, output `{ remark, hint: string | null }`. Server rule: hard level always returns `hint: null`, and the AI never reveals the action itself.
   - AI task `inspecteur`: keep the schema, character **Inspecteur Turing-46**, verdict `human | ai | unsure`. Any verdict unlocks the room.
   - Scripted French fallbacks good enough to play the whole room without a key.
   - Each trial's final quiz becomes optional (`quiz?:`) and is off by default: the trial itself is the test.
   - `stage` in `room.config.ts`: `{ surface: 'table' | 'desk' | 'wall', safeArea }`.
7. Keep the current 3D running with the new names, even if ugly: it is replaced in the next prompts.

## Done when
- The old story cannot be found anywhere. `/plan` tells the whole new museum in plain, beautiful text.
- All nine rooms open with `?jury=1` with their new titles and texts. No console error.
- `npm run check` passes.

## Git
`git pull --rebase`, commit everything, push to `main`:
`7keya jdida: nafs el mat7af, rou7 okhra`
