# Prompt 04: the grand hall and Selma

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. The ribs are **long pyramidal dendrites** grown with `grow()` (Rall's law), held by numbered brass collars, turning from plaster into living fibre above 3.5 m; the vault coffers are **brain folds** (`Folds`); the chandelier is the **nucleus**: each remembered room sends its impulse home (`NerveNetwork.fire`) and lights its branch; the three doors are `Synapse` doors.

You are the architect and lighting designer of the *Salle des Pas perdus*. It is the heart: the visitor comes back here ten times, and each time it must have changed.

**Read:** `docs/DIRECTION.md` §1 to 4 and `docs/CINEMA.md` D. Look at `reference/images/hall.webp`. Replace `HallInterior.tsx`.

## Do
1. **Build the nave from the plan.** Low vestibule, then the explosion of height. Branching ribs generated from a small set of rules (instanced pieces, welded joints, no pipes crossing), vault panels with coffers that follow them, balcony, oculus with one moonbeam full of slow dust. Terrazzo floor with a brass inlay: a long branching line that leads to the three doors. Baked darkness in the corners.
2. **Furniture that tells a life:** desk with a brass lamp, worn edges, a bell, a pile of paper plans, umbrella stand, cloakroom with one coat, two long benches, a rope line, a ladder, a forgotten glove, a fire bucket, floor cleaning sign, clock stopped at 08:01. Everything sits on the floor with contact shadow and real size.
3. **The chandelier** of 420 bulbs: three branches for three wings, sub-branches for rooms. A room remembered lights its bulbs one by one, with sound and warm light that really reaches the floor. It **is** the progress display.
4. **The three great doors**, each in its material, carved with its subject, brass crescent above (lit = a trial is waiting, full = done), hinges, weight. Closed, ajar with light under it, or open. They open when the visitor walks to them, with mass and sound.
5. **Selma.** Only from behind, in backlight, or her hands: a coat, hair pinned up with a pencil, the badge on the counter. Small true gestures: hangs a coat, aligns the tickets, turns off the lamp when you leave. She never turns round. When you come back from a room she has moved somewhere else in the hall.
6. **Four visitors**, far, still, from behind. They leave one by one as the story advances: by the last door the visitor is alone.
7. **HALL-2 is the second great shot of the site.** Make the 12-picture strip, look at it, redo it until the reveal gives a physical feeling of height.
8. Wire the whole loop: exterior → hall → axone → a room (still the old one) → back by the right door. Hall states: first visit, after each wing, forgotten (grey, dust on everything, bulbs off), dawn (sun through the oculus).

## Done when
- The hall has one clear subject per station and at least half of each frame in shadow.
- With sound off and no text, a stranger understands: three doors, a desk, someone to talk to.
- Draw calls ≤ 150, ≥ 45 fps medium. `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `es-sa9ifa el kbira: Selma testanna fik`
