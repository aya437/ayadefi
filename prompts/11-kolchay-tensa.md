# Prompt 11: everything is forgotten, then dawn

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Grand Oubli as a nerve event: connections cut one by one, far ones first; the last impulse runs to the visitor's feet and enters the lamp. Each recall rebuilds one path from the lamp to its wing. Dawn: every path lit at once, slow as breathing. Selma's line is « L'électricité, ici, c'est vous. »

You direct the climax. For one minute the judge must believe that the site has broken and that they have lost everything. Then they must bring it back themselves.

**Read:** `docs/DIRECTION.md` §1, 7 and `docs/CINEMA.md` K, L. Then `progress.ts` (finale states), `Finale.tsx`, `StoryOverlays.tsx`, `sequences.ts`.

## Do
1. **Before the door.** After trial 3, the lamp is in the corner, warm, off. Selma's lines get shorter. The last visitor has left the hall. In front of the round door she says, for the first time, without a joke: « Vous pouvez aussi vous arrêter là. »
2. **Le Grand Oubli**, shot by shot as CINEMA L. Built from the real rooms, hall and paper interface: the ticket loses its punches, the plan goes white fold after fold, the notebook pages turn empty, the tab title loses letters. Sound is taken away layer by layer until only the lamp is left. Then the real opening screen. The address bar returns to `/`.
   - It can be skipped and paused. Never a fake browser crash, never a request to the visitor, never real data loss. Reloading the page at that moment keeps the story state.
   - **The proof that it is not a bug:** the lamp in the corner, and the sentence « Vous l'avez visité. Vous êtes en train de l'oublier. » now without its first half.
3. **The walk back.** Grey causeway, no one on it. Hall full of dust, Selma: « Bonsoir. C'est votre première visite ? » There is only one ticket, blank. The lamp lights 3 m around you: the museum exists only where you are.
4. **Three recalls**, one at each door. She asks like someone who truly does not know: « Il y avait une pièce… je ne sais plus. Qu'est-ce qu'il y avait dedans ? » Answer in your own words (checked locally against accepted ideas, accents and typing errors forgiven) or pick among three objects. A wrong answer is welcome: the lamp shows a piece of the truth, then again. Never blocked. Each answer relights one branch of the chandelier, one wing, and gives one sound back. By the third, she finishes your sentence.
5. **The truth**, short, at the round door: « Cette lampe, c'est vous qui me l'avez prêtée. » · « Vingt watts. C'est ce que consomme un cerveau. » · « L'électricité, ici, c'est vous. » Nothing more is explained.
6. **La Chambre forte** with the lamp, the letter, the drawer (prompt 09).
7. **The dawn shot**, 14 s, one take, ending on the first frame at sunrise (same composition as `premiere-image`, pixel-aligned). « À dans vingt ans. » Title. Credits set like the last page of a catalogue, team name ya_swaya7, every source. Then the museum stays open, at dawn, all lamps lit, free to walk.
8. `?jury=1&scene=oubli`, `&scene=rappels`, `&scene=aube` start each part directly for the demo.
9. `/plan` tells the same ending in text, with the same interaction.

## Done when
- A teammate who does not know says « ça a planté » and, ten seconds later, sees the lamp.
- Tests: no path can lose progress or get stuck, with or without sound, reduced motion, reload, back button.
- `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `kolchay tensa, w el fjar yotla3`
