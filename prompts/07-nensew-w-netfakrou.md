# Prompt 07: forgetting, remembering, and the doors that refuse

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Forgetting is the nerve fading: fibres dim from their ends towards the centre, dust appears, spines fall. A refused room: the impulse starts, slows, turns grey and dies before the gap (`fire(..., { lost: true, reach })`, `Synapse.refuse()`). Looking 600 ms at an exhibit connects it with a lit thread.

You are the gameplay designer. The whole idea of the site must be **felt in the hand**: things go if you do not care for them, and they come back when you do.

**Read:** `docs/DIRECTION.md` §1, 7, 8 and the axone in `docs/CINEMA.md` B. Then `src/kit/glitch.ts`, `useMemoryLevel`, `src/museum/navigation.ts`.

## Do
1. **The fading engine** in `src/core/fading.ts`, pure and tested. Each exhibit has a memory from 1 to 0. It falls only in the space where the visitor is, only when nobody looks at it, never below 0.15, pauses when reading, when a dialogue is open, when the tab is hidden. Normale ≈ 90 s, Lente ≈ 240 s, Arrêtée = never. Reduced motion = Arrêtée.
2. **What you see**, driven by the one `memory` uniform and shared by all exhibits: colour leaves → small details go (a hand of a clock, the label on a bottle) → edges thin into dust that drifts towards the floor. In the cartel, words go one by one, nouns last. The screen-reader text never changes.
3. **What you do:** look at it or hold the lamp (Espace, or press and hold). Dust comes back, colour warms from the point you look at, a low note, and one word said by Selma at times. Restoring must be a small pleasure: work on the timing (450 ms in, 900 ms settle).
4. **Le refus.** Entering a room that is not remembered. Built from the pieces of the rooms themselves, seeded so it differs each time: the axone thread stops, the room tries to assemble (a chair too big, a window from another room, a cartel with three words), collapses softly, tries again with another error, then gives up. Selma's line breaks off. One true clue to the room stays in the notebook as a torn fragment. First time 6 to 8 s, then 2 s. Never frightening, never a fake error message, no flash.
5. **Small failures of memory in the hall**, rare and precise, at most one every 2 minutes: a visitor who was there is not; the clock shows another hour; Selma says a sentence twice; a bench has turned round; your own footsteps come half a second late. None while reading. Off with reduced motion.
6. `/dev/oubli`: sliders to see every state.

## Done when
- A person who was told nothing understands in the first room: « si je regarde, ça revient ».
- All visitor texts are reachable whatever the state (test it). No effect above 3 flashes per second.
- `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `nensew w netfakrou: edh-dhekra tdhoub w terja3`
