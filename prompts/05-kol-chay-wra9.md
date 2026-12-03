# Prompt 05: the interface becomes paper

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. No arrows anywhere: direction is shown by the impulse each footstep sends along the floor thread (DIRECTION §7b).

You are a graphic designer who prints things for museums, and a front-end engineer. The current interface is the part that looks generated. **Delete it, do not restyle it.**

**Read:** `docs/DIRECTION.md` §5, 6, 7. Then all of `src/museum/Overlays.tsx`, `RoomOverlay.tsx`, `src/kit/ui.tsx`, `Dialogue.tsx`, the CSS.

## Do
1. **Remove:** top bar, search box, pins, map card, minimap, zoom controls, onboarding and level dialogs, floating buttons, every panel style. Delete the CSS too.
2. **Paper kit** in `src/kit/paper/` (CSS + SVG, no image over 30 KB): `Ticket`, `FoldedPlan`, `Notebook`, `CartelSheet`, `Stamp`, `Subtitle`, `AudioGuide`, `Notice`. Real paper: grain, fold lines with light on one side, perforation, offset ink slightly out of register, contact shadow. Text stays real, selectable HTML.
3. **The desk scene** (HALL-3): Selma slides **three tickets** over the counter. « Une nuit douce », « Une vraie nuit », « Une nuit blanche », each with one honest sentence about the difference (help, hints, memory fading slower or not at all). Beside them the « Laissez-passer » for a free visit, and the audio guide (language, text size, memory fading Normale / Lente / Arrêtée, sound, reduced motion). The chosen ticket is torn and goes into the bottom-left corner of the screen: that is your progress from now on. The tutorial is this scene: look, walk, lean in, remember. **No instruction screen.** Three tiny hints at most, written on the world, gone once understood.
4. **The folded plan** (key P, or the ticket corner): unfolds in the hands in 3 folds, 700 ms. An engraved drawing of the museum, the route walked in ink. Unremembered rooms are **blank paper**, with a torn edge. Choosing a room walks there (or cuts with reduced motion). It is also the accessible navigation list.
5. **Cartels.** In 3D, an engraved or printed wall label, sharp at 1.5 m. Leaning in (click or Enter) brings the camera to the exhibit and the same cartel sets itself in large type in the empty third of the frame, no box, on the darkness of the picture itself, with the source and the mark « Archives » or « Souvenir de 2046 ». Esc or walking away closes it. Contrast AA guaranteed by the composition plus a soft local darkening.
6. **The notebook**: one page per remembered room, a drawn object (from the 3D silhouette), one sentence, the date and hour. Printable.
7. **Subtitles**: one line, no box, soft dark halo, « Selma » in small caps the first time. Speed follows the voice, or the reading time, and can be paused.
8. **Notices**: loading, room in restoration, 404 (« Cette salle n'a pas encore été oubliée. Elle n'existe pas. »), no WebGL (goes to `/plan`), AI offline.
9. Apply the same typography to `/plan` and `/credits`: they must look like the printed catalogue of the exhibition.
10. Focus, hover and pressed states drawn as warm light or a paper lift. Phones: everything reachable with a thumb.

## Done when
- At rest: the world and two paper corners, nothing else.
- Nothing from the banned list exists in the CSS or on any screenshot. Show the shots to yourself and ask "which template is this?": the answer must be none.
- The whole visit works by keyboard, and a screen reader hears a clear path. `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `la boutounet la cartouchet: kol chay wra9`
