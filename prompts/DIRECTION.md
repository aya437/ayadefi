# DIRECTION: the single truth for story, layout, look and feel

Every prompt and every session reads this file first. If older docs or code disagree with it, this file wins.

> **The brain decision (overrides anything older below and in the prompts).** The visitor is **inside a human brain**. The neurons are the building; electricity travels through them; and all of it is dressed as a grand museum at night. In one image: a living nerve cell the size of a cathedral, which somebody furnished with walnut, brass, velvet ropes, frames and wall labels. See §2b, §4b and §7b.
Visitor text is French (with accents). Code, comments and docs are English.

---

## 1. The story

**Title:** *Dernier Croissant*, le musée des réussites de l'Humanité, 2006–2046.

**Premise.** You typed something silly into an obscure AI and it sent you to 2046. You visited a museum there. Now you are back in 2026 and the memory of that visit is going. This website is not the museum: **it is your memory of it**. You walk inside your own head. That is why doors are missing and words fall off the walls: **the building is a brain**, a nerve cell the size of a cathedral, furnished as a museum, and the signals you see running through it are your own memory working.

**The guide: Selma**, curator in 2046. Badge: « Guide 100 % humaine ». Warm, quick, funny, never grand. She uses « vous ». You have forgotten her face: she is only ever seen from behind, in backlight, or as a hand on a counter. You have not forgotten her voice. Near the end she says: « Vous avez oublié mon visage. Ce n'est pas grave. Vous avez gardé ce que j'ai dit. »

**The lamp (the strange object).** A small clear bulb with no wire. Its filament is a crescent. Engraved: « 20 W ». It is warm, and it is off.
- It is seen early in the AI room, lit, under glass. Label: « Prêté par un visiteur de 2026. Nous ignorons encore lequel. »
- The visitor *finds* it later, in trial room 3, when the last brick breaks.
- When everything is forgotten it is the only thing still glowing.
- Reveal: a human brain runs on about 20 watts. **« L'électricité, ici, c'est vous. »** The light of this museum is you, remembering. The museum shines when the visitor remembers and goes dark when a machine remembers for them.

**The turn (le Grand Oubli).** Opening the last door breaks the site. It stammers, tries to load itself from memory, fails, goes quiet, and the visitor is back at the very first screen, as if nothing had ever been done. Blank ticket. Selma: « Bonsoir. C'est votre première visite ? » Only the lamp is still in the corner. They walk back into a grey museum and relight it by *remembering*, one answer per wing, in their own words or by choice. Then the last door opens for real.

**The end.** The Vault of Human Thought. The visitor writes a letter to 2046 without any AI. It is stamped « 100 % humain », put in a drawer, and the drawer lights up. Dawn comes through the museum for the first time. They leave with a ticket 2026 → 2046. Last line from Selma: « À dans vingt ans. »

**Emotional order:** wonder → curiosity → tenderness → unease → loss → effort → dawn. The museum is about **successes**. It is never cynical and never a horror game.

**Reality rule.** 2006–2026 is real, sourced and dated. 2026–2046 is our fiction, told as calm history, and every fictional label carries the small mark « Souvenir de 2046 » (imagined). Real ones carry « Archives ». People before companies, always.

---

## 2. The plan of the museum

Nine rooms: 3 trials + 6 memory rooms. The internal IDs stay as they are in the code (they are just slots). What the visitor sees changes.

| Wing | Trial (crescent on the door) | First memory | Second memory |
|---|---|---|---|
| **1. Le Hasard** | `salle-1` **Le Salon de la Roulette** (CGI) | `passe-1` **Les Hasards heureux** | `futur-1` **La Vie connectée** |
| **2. Le Doute** | `salle-2` **Le Poste de Contrôle** (Deliwrapp) | `passe-2` **La Pièce vide** (Santé) | `futur-2` **Vingt Watts** (IA générative) |
| **3. Le Courage** | `salle-3` **L'Atelier de Casse** (Capgemini) | `passe-3` **La Chaise de 2100** (Climat) | `futur-3` **La Chambre forte** (the letter, the finale) |

Public addresses: `/salle/1..3` unchanged. Memory rooms: `/memoire/hasards-heureux`, `/memoire/vie-connectee`, `/memoire/piece-vide`, `/memoire/vingt-watts`, `/memoire/chaise-2100`, `/memoire/chambre-forte`. The old `/passe/N` and `/futur/N` redirect.

**Every memory room holds both times.** You enter in the real past (2006–2026), walk through, and come out in 2046. The room changes light and material as you cross. There is a threshold on the floor: a brass line engraved « 2026 ».

**Unlocking (existing logic in `progress.ts`, keep it):** a trial sets its value 0 → 1. That opens the first memory of the wing; visiting it opens the second. Trial 3 needs trials 1 and 2. `futur-3` starts the Grand Oubli.
**Nobody is stuck:** at the front desk, the visitor can take a « Laissez-passer » (free visit): every door open, story still works. `?jury=1` does the same.

**Around them:** the causeway and façade (first frame; the low lanterns of the causeway are the rings of an axon, the black still water is spinal fluid), the **Salle des Pas perdus** (grand hall) with Selma's desk, three great doors, and a side gallery with the temporary exhibition « 20 ans de Nuit de l'Info ».

**How spaces join.** Hall → a short dark passage (an *axone*, built like a real axon: myelin sleeves of pale plaster 3 m long with a bare brass ring between them; the signal jumps ring to ring, and every footstep sends a small impulse along the floor thread) → a **synapse door** → room. The scene swap happens inside the darkest part of the passage. **The visitor never sees a fade to a page, a loading bar or a pop.**

### 2b. The anatomy is the architecture (real biology, museum materials)

- **Cell body = the museum.** The grand hall is inside it. Its **nucleus is the chandelier**.
- **Dendrites = the ribs of the vaults.** They rise from the floor like columns, branch, get thinner (Rall's law), and knit the ceiling. Outside, they leave the building and vanish in the dark.
- **Axon = every path and passage**, wrapped in myelin: long smooth sleeves of pale plaster, 3 m each, a bare brass ring between them. **The signal jumps from ring to ring.** The lanterns of the causeway and the lamps of the passages are those rings.
- **Synapse = every door.** Two surfaces that almost touch, a 40 cm gap of darkness at the threshold. A spark reaches the edge, a cloud of small warm grains crosses the gap, and the door opens. At every door, never skipped in the story.
- **Spinal fluid = the still black water** outside: clear, calm, reflecting everything.
- **Brain folds = the far walls of the world and the coffers of the ceilings**: huge soft ridges, barely lit, a night landscape above the visitor.
- **Each wing has its own family of cells:** long pyramidal columns in the hall; star shapes (astrocytes) for the long gallery; wide flat fans like Purkinje cells for the climate chamber; a hippocampus spiral for the storeroom racks and for the vault.

**Where the brain meets the museum.** Below about 3.5 m: the museum (terrazzo, walnut, brass, skirting, benches, ropes, cases, frames, labels, coats; everything a hand touches is human and well made). Above: living matter takes over, plaster becomes fibre with no visible border. **The joints are the beauty:** a dendrite held by a brass collar with a number engraved, a frame hung from a fibre, a fibre grown around a bench, a rope barrier protecting a root, a label naming a neuron like a sculpture.
**Living matter:** matte, pale bone to deep plum, slightly translucent where light passes behind, fine fibres along its length, irregular thickness, small spines. Never smooth pipes, never tentacles, never wet, gory or medical.

---

## 3. How it feels in the hand

First person, eye height 1.6 m, 45–50° lens. It is a **walk through composed shots**, not a free-roaming game and not an orbiting 3D model.

- Each space has 4 to 9 **stations** linked by curved paths. Each station is a hand-framed photograph: foreground, subject, depth.
- **Go:** click what you want to see, or a soft footprint of light on the floor. Scroll or ↑ walks forward along the path, ↓ back. **Look:** drag, or ← →, limited to a natural head turn (±60° horizontal, ±20° vertical), and the head eases back. **Act:** Enter or click.
- Walking has weight: 1.4 m/s feel, ease in and out, 1–2 cm of head bob, footsteps that change with the floor, a breath when you stop. No teleporting, no orbit, no zoom buttons.
- Approaching an exhibit brings the camera to it, like leaning in. The rest falls slightly out of focus and dark.
- Hover answers in the world: the object warms by 8 %, the dust around it moves. No tooltips.
- **Silence and emptiness are allowed.** One thing to look at per station.
- `prefers-reduced-motion` or the setting: the camera cuts between stations with a 250 ms dissolve. Everything still works.

---

## 4. The look

A great night museum photographed on film. References to aim at: the Neues Museum and the Musée d'Orsay after closing time, James Turrell for light, the lighting of *Inside* and *Control*, exhibition design by Bureau Betak. `reference/alive.webp` and `reference/hall.webp` are the ambition for scale and mood.

**Light tells the story.** One warm source per shot, one cold fill, and real darkness. At least half of every frame is in shadow. Warm = remembered. Cold = not yet.

**Materials (few, good, shared):** pale lime plaster, dark terrazzo, oiled walnut, aged brass, black wool felt, thin old glass, paper. Real CC0 textures at 1K, not flat colours. Nothing looks like plastic.

**The brain is the architecture, openly (see §2b):** dendrite columns that branch and knit the vaults, myelinated passages with brass rings, synapse doors, folds above in the dark, and impulses that run through all of it. A stranger must say both « I am inside a brain » and « this is a museum » within two seconds. No floating particles everywhere, no blue hologram, no science-fiction screensaver, no medical stock image.

### 4b. Electricity (one shared system, `src/kit/three/nerve/`)

- A network is a graph of real curves with lengths, joints and named ends (a lamp, a door, an exhibit). Impulses are computed in the shader from a small array (24 at most). `fire(from, to)` travels the real route, splits at branches and calls `onArrive`: **something always happens where it arrives** (a lamp warms, a door opens, a word comes back, an object regains colour). No decorative lightning.
- Look: a white-hot head of 15 cm, an amber body, a tail that cools over 1.5 m, light carried inside the fibre like a filament under skin. It warms the nearby walls (two pooled moving lights at most). On rings it pauses 60 ms, then jumps.
- Speed 7 m/s near you, up to 25 m/s in the distance. At rest the brain is calm: one far impulse every 4 to 8 s, at irregular times. After a discovery, a wave crosses the whole space, then silence.
- Colour: amber and white only; cold blue-grey for a signal that gets lost. No neon blue, no purple lightning, no zigzag. No full-screen flash, never more than 3 changes per second. Reduced motion: the path warms slowly with no moving head.

**Each room has its own architecture, light, floor, sound and one unforgettable thing.** If two rooms could be confused in a black-and-white thumbnail, one is wrong.

| Space | Shape | Light | Floor and sound | The unforgettable thing |
|---|---|---|---|---|
| Façade | The cell body: a huge pale dome and dendrite roots rising from black still water (spinal fluid), causeway of stone leading to one lit synapse door | thin moon behind, amber from the door | water, far bell | The thin moon sits exactly in the opening of the dome; one tiny person with a lantern on the causeway |
| Salle des Pas perdus | Round nave inside the cell body, 20 m high, long pyramidal dendrite columns knitting the vault, gallery above | one shaft of moonlight from the oculus, amber at the desk | terrazzo, long echo | The nucleus: a vast branching chandelier of hundreds of unlit bulbs. Each remembered room sends its impulse home and lights a branch |
| Salon de la Roulette | Low octagonal salon, curtains, mirrors | one green-shaded lamp | thick carpet, muffled | The wheel, sunk in the floor, 4 m wide |
| Poste de Contrôle | Narrow frontier booth, window, queue ropes for nobody | a single desk lamp, sodium night outside | lino, a wall clock | The empty chair across the desk, and the stamp |
| Atelier de Casse | Demolition workshop, a wall made of the worst of the 2026 web | work lamps on stands, dust | concrete, chains | The wall itself |
| Les Hasards heureux | The museum's storeroom: long racks, crates, things under white sheets | low raking light through slats | planks that creak | You pull the sheets off |
| La Vie connectée | One very long narrow gallery | the scroll itself is the only light source | felt, near silence | **The last infinite scroll**: a 40 m ribbon of glowing paper that runs along the ceiling, the wall, the floor, and ends in a glass case |
| La Pièce vide | A perfectly ordinary white room, too large | even milky daylight, the only bright room in the building | linoleum, birds outside | **Nothing happened here.** A calendar of 2041, a framed front page never printed |
| Vingt Watts | Machine hall, immense black hulks, cooling towers as models the size of houses | red signal lamps far away, one warm bulb close | steel grating, deep hum that stops when you reach the bulb | **The scale**: a power station against one bulb the size of a fist |
| La Chaise de 2100 | Round plenary chamber, 195 name plates, the sea just outside at window height | grey-green sea light | carpet, water against glass | **The empty chair**, smaller than the others. You sit: the camera drops to a child's height |
| La Chambre forte | A tunnel into ice-cold rock, then a wall of thousands of small drawers | each drawer is a tiny warm light; then real dawn | stone, breath | The drawer with your name on it |

---

## 5. The interface: there is no interface, there is paper

What makes the current build look generated: modals, cards with a title and a subtitle, pill buttons, a top bar, a minimap, zoom buttons, a floating mascot, an "index" counter, glass panels, the same panel style everywhere. **All of that goes.**

Everything the visitor reads or touches is **an object a museum would print, engrave or hand over**:

| Need | Object |
|---|---|
| Start, level | Selma slides three tickets across the desk |
| Progress | The ticket, punched once per room. It sits half out of the bottom-left corner, like in a coat pocket |
| Map, fast travel | A folded paper plan that unfolds. Rooms not remembered yet are missing: the paper is blank there |
| Collected memories | Visitor's notebook, handwritten feel, one page per room |
| Exhibit text | A **cartel**: a real museum wall label in the 3D scene, and when you lean in, the same label in HTML, large, set beside the object, with no box around it |
| Dialogue | One line of subtitle at the bottom, centred, no box, speaker in small caps once |
| Settings, language, help | The audio guide: a small handset object, opens a plain, quiet, readable sheet |
| Errors, loading | Museum notices: « Salle en restauration », « Le gardien cherche la clé » |

**On screen at rest: the world, the corner of the ticket, the corner of the audio guide. Nothing else.** Direction is shown by the impulse your footsteps send along the floor, never by arrows.

**Type.** Young Serif for titles and cartels, Atkinson Hyperlegible for reading. Large size contrast: a cartel title at 40–64 px beside text at 18–20 px. Left aligned, ragged right, 58 characters maximum. Real French typography (« », non-breaking spaces, é on capitals).
**Colour.** Night `#070D18`, bone `#E6E4DF`, ink `#17130E`, lamp `#FFB95A`, oxblood `#5C1F1B` for stamps only. Each room may add one colour that exists in its materials.
**Shape.** Paper edges, perforations, folds, stamps slightly rotated, offset printing grain. Corners are square. Shadows are contact shadows.

**Banned, with no exception:** rounded cards in a grid, pills, glassmorphism, gradient text, neon outlines, glow borders, emoji, icon + title + sentence triplets, centred hero with a button, "Commencer l'aventure", "Plongez dans", "Découvrez", exclamation marks in system text, generic particles, lens flares, loading spinners, default blue links, tooltips, toast messages.

---

## 6. The writing

Short spoken French. One idea per line. Concrete nouns, names, hours, objects. If a line could be in any museum, delete it.

- No: « Découvrez comment l'ARN messager a révolutionné la médecine. »
- Yes: « Pendant des années, on a refusé de payer les recherches de Katalin Karikó. Elle est revenue au laboratoire le lendemain. »

A cartel = title (max 6 words) · person and year · text of 60 words maximum · one line « Archives » or « Souvenir de 2046 » · source. No em dashes in visitor text. No invented facts about real people. Anything uncertain goes to `docs/TODO-FACTS.md` and stays off the wall.

---

## 7. Forgetting (the mechanic)

- Nearby exhibits slowly lose detail: the model thins into dust, words leave the cartel, colour drains. Leaning in, or one press of the lamp key (`Espace`), brings them back with warmth and a small sound.
- Levels: **Normale / Lente / Arrêtée**, chosen at the desk with the ticket and changeable at any time. Off automatically with reduced motion.
- It is an effect only. Nothing is deleted, no game over, the HTML text is always complete for screen readers and once the visitor leans in, it stays readable.
- **Locked doors (« le refus »):** entering a room not yet remembered: the place tries to form. Wrong chairs, a wall from another room, a sentence that stops. It tries twice, fails, and the visitor is gently back in the hall. The first time lasts 6–8 s, later 2 s. Each refusal shows one true clue.
- Never a television glitch (no RGB split, no scanlines). It is **a memory failing**: things missing, misplaced, repeated, unfinished.

### 7b. The visitor is the signal

- Every footstep sends a small impulse into the floor thread; it runs ahead and shows the way. This replaces arrows.
- Looking at an exhibit for 600 ms connects it: a thread lights from the visitor to the object. This is how a memory comes back.
- The chandelier is the nucleus: each remembered room sends its impulse home and lights its branch. Returning to the hall, the visitor sees it arrive.
- Trial finished: the strongest impulse leaves the room, races through the passage beside the visitor, and opens the next synapse.
- Locked room: the impulse starts, slows, turns grey and goes out before the gap. The door does not know you.
- Forgetting: fibres dim from their ends towards the centre, dust appears, spines fall.
- Grand Oubli: connections cut one by one, far ones first. The last impulse of the building runs to the visitor's feet and enters the lamp.
- Three recalls: each answer rebuilds one path, visibly, from the lamp to the wing.
- Dawn: the whole brain lit, every path at once, slow as breathing.

---

## 8. Technical frame

- Keep: Vite 6, React 19, TypeScript, R3F 9, drei 10, zustand 5, one canvas, `src/kit` shared library, rooms as data, team room contract v1 (add, never break), `/plan` as the full version without 3D, `npm run check`.
- Runs on a laptop with integrated graphics: 45 fps at 1600×900 on « moyenne », at most ~150 draw calls per space, 350 K triangles, one shadow light, 120 MB of textures. Instancing for anything repeated. Bake with vertex colours, gradient and decal shadows before adding lights.
- Download: first view ≤ 1.2 MB without the video, each memory room ≤ 600 KB, loaded while walking in the passage.
- Reuse first. A new shared piece goes in `src/kit`; a thing used once stays in its room folder.
- Accessibility is part of the look: keyboard for everything, visible focus designed as warm light, real HTML text, AA contrast, no more than 3 flashes per second, French first, then English and Arabic.

---

## 9. The quality gate (end of every prompt)

1. `npm run check` passes.
2. `npm run shots` (created in prompt 02) and **look at every picture**, at 1600×900 and 390×844. Ask for each one:
   - Would a studio put this in its portfolio? What is the first thing that says no?
   - Cover the text: do I know which room I am in and where to look?
   - Is there anything from the banned list? Floating, clipping, z-fighting, stretched texture, square halo, plastic?
3. Fix the worst thing, take the pictures again. Three rounds at most, then move on and write what is left in `docs/RESTE.md`.
4. Walk the path in the running site with the keyboard only. No console error.
5. Commit and push with the message given by the prompt.
