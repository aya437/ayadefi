# Prompt 12: the sound of the museum

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Nerve sounds (CINEMA B): a very low slow pulse, felt more than heard; a soft tick on each ring, moving in space; a breath of grains at each synapse; total silence when a path dies.

You are the sound designer. Half of cinema is sound, and right now there is almost none.

**Read:** `docs/DIRECTION.md` §3, 4, 8, `docs/CINEMA.md` (the sound notes in every space), `docs/VOIX.md`, `src/core/audio.ts`, `speak.ts`.

## Do
1. **A small mixer**: buses for voice, steps, objects, air, music. Voice lowers air and music by 6 dB with soft attack. Master limiter, about −16 LUFS, nothing above −1 dBTP. Starts only after the first gesture, pauses with the tab.
2. **Space has a voice.** One generated impulse response per space (nave 6 s, carpeted salon 0.2 s, felt gallery almost none, white room hard and short, machine hall metallic, vault deep). Moving through the axone **crossfades the rooms by distance**: you hear the next one before you see it.
3. **Steps** by material, in time with the head bob, 5 variations each, quieter when slow: stone, terrazzo, carpet, boards, lino, steel grating, felt, frost.
4. **One air per space** in two or three layers with slow change: water and far bell, nave, salon, night road, workshop, boards and slats, felt and breath, birds, machine hum in layers that **can be removed one by one**, sea on glass, rock.
5. **Objects**: sheet, stamp, paper folds, ticket tear, punch, big doors, chair, drawer, bulb filament, lamp warming, dust coming back. Soft, close, real. No beeps, no whoosh, no success jingle.
6. **Music**: very little. One theme of five notes, felt piano, first heard incomplete (it stops on the fourth note, always). Each wing gives it an instrument. It is only complete at dawn.
7. Synthesize with Web Audio where it truly sounds good; otherwise use CC0 recordings (Freesound CC0, or Sonniss GDC if the licence fits), Opus or MP3 mono at 64–96 kbps, ≤ 1.5 MB in total, loaded per space, credited.
8. **Selma's voice.** `npm run voix -- <recording.wav>`: cuts one long recording into the numbered lines of `docs/VOIX.md` (silence detection with ffmpeg, then a check page `/dev/voix` to listen and correct), cleans, levels, names the files. Until then, lines are text with a soft pencil sound: never a browser robot voice.
9. Subtitles for sounds that carry meaning (« [les oiseaux s'arrêtent] »). Everything understandable without sound.

## Done when
- Eyes closed, you know which room you are in, and when you are about to change.
- The four silences work: end of the ribbon, empty room, filament, Grand Oubli.
- `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `sout el mat7af: sakker 3inik w ta3ref win enti`
