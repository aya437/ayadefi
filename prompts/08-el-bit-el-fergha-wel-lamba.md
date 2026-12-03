# Prompt 08: La Pièce vide and Vingt Watts

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Brain families: La Pièce vide is the only room where living matter withdraws; in Vingt Watts the machines have no fibre at all and the bulb is wired to a single living dendrite.

*(Can run at the same time as 09 and 10, each on its own branch, by another person.)*

You direct two rooms that answer each other: one where nothing happened, one where something enormous is beaten by something tiny. These are the two most important memories for the jury.

**Read:** `docs/DIRECTION.md` entirely, `docs/CINEMA.md` A, H, I, and the Health and GenAI parts of `reference/concept-brief.txt`. Texts are in `src/content/rooms.ts`: improve them if the room asks for it, keep the facts and sources.

## Do
Work in `src/memoires/piece-vide/` and `src/memoires/vingt-watts/` only. Reuse the kit. If a shared piece is missing, add it to the kit in its own small commit.

1. **La Pièce vide**, from the plan. Green corridor with the real past, then the white room.
   - The corridor is narrow, human, tired. The refused letter is the emotion. Millions died: no joke, no game sound, no counter here.
   - The blinding door, the birds, the search for the exhibit, the four brass lines J0, J2, J5, J30.
   - The brass handle « Et si on l'avait détecté 30 jours plus tard ? »: a real, simple, explained spread model (local function, tested, exponential with the day of detection), a world map of about 4 000 instanced points on the floor (Natural Earth, public domain, reduced to ≤ 12 KB). Also usable with arrow keys, with the result said in text. Marked « Souvenir de 2046 · simulation ».
   - Releasing brings the empty room back. It is the only room with daylight: protect that shock.
2. **Vingt Watts**, from the plan. Scale, hum, labels written by hand, then the long walk to the bulb.
   - Hulks: instanced, detailed by shadow and tiny lamps, never sci-fi blue. Steam made of a few soft cards.
   - About 1 500 paper labels, instanced, 60 words of handwriting in one atlas, moving when you pass.
   - The bulb is the best object of the whole site: thick old glass, tiny bubbles, crescent filament with real glow and a thread of smoke-grey, brass base with the engraving « 20 W », reflection of the room in it. It is `kit/three/Lampe`, the same component as the lamp of trial 3: perfect it there (create it if prompt 06 is not merged).
   - The comparison is exact and honest: « environ 20 watts » for a brain, and for the data centre only a figure you can source. If there is no solid one, say it in words.
   - « 100 % humain » station: two short texts, no judge, no score: « L'un des deux a coûté une nuit à quelqu'un. » Then the label and the Vault are announced.
   - The bulb's card: « Prêté par un visiteur de 2026. Nous ignorons encore lequel. »
3. Each room: arrival line from Selma, one line at the exhibit, one when leaving; visited once the key station was reached; fading from prompt 07 (if it is not merged yet, use the existing `memory` value); layered ambience; portrait framing.
4. Make the walk strips of both ★ moves and redo them until they work without sound and without text.

## Done when
- Someone who leaves La Pièce vide is silent for a second. Someone who reaches the bulb turns round by themselves.
- ≤ 600 KB and ≤ 150 draw calls per room. Keyboard, reduced motion and `/plan` carry the same content. `npm run check` passes.

## Git
`git pull --rebase`, commit, push (or pull request if you work in parallel): `el bit el fergha wel lamba mta3 3echrin watt`
