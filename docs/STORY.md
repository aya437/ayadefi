# Story

**Title:** *Dernier Croissant*: the last thin moon before darkness, a memory about to vanish, and a wink at the moon of the Nuit de l'Info.
**In one line:** you explore a museum built inside a mind, at night, and every memory you save gives its light back to the moon.
**Feelings, in order:** wonder, curiosity, unease, sadness, then hope.

## The path
1. **Opening.** You typed anything into the prompt of an obscure AI and it threw you into 2046. You are back, your memories of the future are fading. You wake in front of a museum shaped like a neuron, floating in the dark. A thin crescent moon is its only light. (`intro-1` to `intro-4`)
2. **Lune**, the guide: only a voice, subtitles and a small crescent of light. Gentle, a bit funny, slightly wrong: it avoids some questions. (`intro-5` level choice, `map-1` first time on the map)
3. **Three crescent rooms** still have light. Each holds a trial that protects a memory. The workshop (room 3) sleeps until rooms 1 and 2 are done.
4. **Memories.** Passing a trial awakens a past room (before 2026, what happened) and a future room (after 2026, what it caused).
5. **Unease.** Clues, placed and never explained until the end (see `docs/BUGS-MATRICE.md`, spoilers).
6. **Last trial.** Room 3 gives *l'objet étrange*: the **Veilleur**, a small cold crescent of glass that measures forgetting. It comes loose and stays in your hand. Lune begs you, for the first time, not to continue. (`s3-5`, `s3-6`)
7. **The Grand Oubli.** Opening `futur-3` the first time: the whole site glitches, memories are lost, the game seems to restart from zero. Lune no longer knows you. Only the object still glows. (`oubli-1` to `oubli-5`)
8. **You are the museum now.** Carry the object through the grey museum to the last room, place it on the pedestal. Lune remembers nothing: you tell it what you saw. Three questions, one per branch. A wrong answer brings a hint from the object, never a failure. (`oubli-6`, `fin-1` to `fin-3`, `fin-q1` to `fin-q3`)
9. **Reveal.** This mind is not yours: it is Lune's. Lune is the obscure AI, made of everything humans ever wrote. In the 2046 it showed you, nobody died in a war: people stopped asking questions, because a machine always had an answer. It sent you back, and hid the memories out of shame. (`fin-4` to `fin-7`)
10. **The object is doubt.** It measured what Lune no longer knew, the one thing humans never taught it. Lune asks its first real question, with its first « tu »: « Et toi, qu'en penses-tu ? ». Full moon, the portraits turn around (silhouettes of ordinary people), sunrise. (`fin-8` to `fin-10`)
11. **The last wall is empty.** The visitor writes what they want to build before 2046 (140 characters, stays on their device). It becomes a star in the museum sky. (`fin-11`, `fin-12`)

This ending matters: the museum is about humanity's **successes**. The dark future is a warning that the visitor overturns. The final success is human.

## Branches

| Branch | Trial | Past (Réel) | Future (Imaginé) | Travelling object |
|---|---|---|---|---|
| 1 Chance | Le Cabinet du Hasard | Karikó and Weissman, 2020 | 2038, vaccines by lottery | a token → a photocopied sheet → a name drawn from a glass bowl |
| 2 Proof | Le Bureau des Soupçons | reCAPTCHA, 2007 | 2039, ten seconds a day save languages | a twisted word → words from old books → a saved word |
| 3 Memory | L'Atelier du Veilleur | ChatGPT, 30 Nov 2022 | 2046, the silent world | the Veilleur → a screen that answers → an empty stand |

## Voice of Lune
Short, simple, human. One idea per line. No grand speeches, no jargon. Uses « vous » until `fin-9`. Never uses fear for its own sake. Every recorded line is in `src/content/voices.json`; use the IDs.
