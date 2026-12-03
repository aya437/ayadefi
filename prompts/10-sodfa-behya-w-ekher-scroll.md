# Prompt 10: Les Hasards heureux and La Vie connectée

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Brain families: the storeroom racks follow a hippocampus spiral; star-shaped cells hold the long gallery and feed the scroll like a nerve.

*(Can run at the same time as 08 and 09, each on its own branch, by another person.)*

You direct the two rooms of the first wing: the first memories the visitor gets. One is full, dusty and playful. The other is almost nothing: a line of light.

**Read:** `docs/DIRECTION.md` entirely, `docs/CINEMA.md` A, F, G, the Connected life and Happy accidents parts of `reference/concept-brief.txt`, the texts in `src/content/rooms.ts`.

## Do
Work in `src/memoires/hasards-heureux/` and `src/memoires/vie-connectee/` only. Reuse the kit.

1. **Les Hasards heureux**, the storeroom.
   - Racks made from a set of about 14 instanced objects with different scale, wear and position, so they look collected for fifty years. Hidden among them: small objects of the other rooms.
   - The light: hard, low, striped, with dust only inside the stripes.
   - **The sheet pull.** Cloth as a subdivided mesh with a precomputed drape (project it on the object, relax it a few steps at load), dragged from the grabbed point, then slides off with delay along the cloth and settles in folds. Keyboard: hold Enter. It must be a joy to do four times.
   - Before each pull: « À quoi ça servait, au départ ? » Three handwritten luggage labels tied to the sheet. Wrong answers are funny and lose nothing.
   - WhatsApp 2009, gaming graphics card → AlexNet 2012 (it links to the roulette's 2012 and to Vingt Watts), Instagram 2010, and the small light one: Foldit 2011 or Hanny van Arkel 2007. Objects, not logos: a phone with only a status line, the card with a game controller, a check-in pin and a photo, a school telescope poster.
   - 2046: two crates. The 4 a.m. invention of Nuit de l'Info 2031, and the translation bug that helped read Linear A. Both marked « Souvenir de 2046 ».
2. **La Vie connectée**, the long gallery.
   - The ribbon: one long curved mesh following the path in CINEMA G, one shader scrolling an atlas of about 40 invented posts (no real brand, no real face), emitting light: the colour of the feed really changes the walls (a few moving lights or a cheap projected gradient).
   - Scroll input drives the feed, as in CINEMA G. Keyboard, touch and reduced motion have a clear equivalent: hold ↓, and it ends after a fixed effort.
   - The five niches told by people: the driver (name the gig-work debate), M-Pesa with Nick Hughes and Susie Lonie and the user who had no bank account, the map, the guest house, the grandmother. Ordinary people are composite characters and marked so.
   - 2046: natural stopping points, written like a food label on the last metre of paper.
   - **The end**: the sentence under glass, then 4 seconds where nothing asks for anything. No button, no next. Then the passage back lights by itself.
3. Each room: Selma's three lines, visited state, fading, sound, portrait framing, walk strips.

## Done when
- People pull the fourth sheet faster than the first. People stop talking at the end of the ribbon.
- The two rooms cannot be confused with any other in a black-and-white thumbnail.
- ≤ 600 KB and ≤ 150 draw calls per room. `npm run check` passes.

## Git
`git pull --rebase`, commit, push (or pull request if you work in parallel): `sodfa behya w ekher scroll fel denya`
