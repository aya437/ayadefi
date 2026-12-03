# Prompt 09: La Chaise de 2100 and La Chambre forte

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Brain families: Purkinje fans form the plenary ceiling of La Chaise de 2100; the Chambre forte drawers line a hippocampus spiral and each lights as the letter's impulse reaches it.

*(Can run at the same time as 08 and 10, each on its own branch, by another person.)*

You direct the room where the visitor sits in the place of someone not yet born, and the room where they leave something for them.

**Read:** `docs/DIRECTION.md` entirely, `docs/CINEMA.md` A, J, K, the Climate and exit-room parts of `reference/concept-brief.txt`, the texts in `src/content/rooms.ts`.

## Do
Work in `src/memoires/chaise-2100/` and `src/memoires/chambre-forte/` only. Reuse the kit.

1. **La Chaise de 2100.** Round chamber with the sea at window height.
   - Sea: one shared water material, seen in section against old glass, foam line, grey-green light moving on the ceiling.
   - 195 places, instanced, with the names of the parties on paper plates from one generated atlas (check the list and the number at the source), and traces of people: a jacket, glasses, a coffee, notes. Nobody there. It is 5 in the morning after the last night.
   - Tony de Brum is the main character. Figueres, Tubiana, Fabius each have one place, one object, one sentence. Marshall Islands at about 2 m above the sea: say it with a brass line on the wall, if the source confirms it.
   - Both sides honestly: « Un accord imparfait qui a changé la direction du monde, et que l'on éprouve encore. »
   - **Sitting** and the vote, as in CINEMA J. Three motions, one per visit. The third paddle, « je demande pourquoi », is the one people will remember. No right answer, the chamber only tells what each choice asks of people in 2100.
   - Towards 2046: the Welsh law of 2015 (real), then the seat everywhere (imagined).
2. **La Chambre forte.** Tunnel, round door, cylinder of about 6 000 drawers (one instanced mesh, names from an atlas, three material variations, some ajar).
   - This room is reached twice: first it triggers the Grand Oubli (prompt 11, leave one clean call `startGrandOubli()`), then it is real.
   - The lamp in the socket: light climbs ring by ring.
   - **The letter.** Choose one action card from the rooms visited (écrire sans IA pendant une semaine; rejoindre un projet de science citoyenne; poser des limites à mon téléphone; lire l'accord de Paris). Then a sheet of paper, a pen sound, 280 characters, first name optional. No suggestion, no completion, spell check off: « Ici, personne ne vous aide. C'est le but. »
   - Stamp « 100 % humain », two folds, the drawer, the name. Around it, 12 example letters written with care, marked as written by the team.
   - It stays on the device, and the screen says so. The text is inserted as text only, never as HTML.
   - **The ticket 2026 → 2046**: a beautiful PNG made on canvas with the sentence, the card, the date, a crescent phase of the visit and the museum's engraving, plus a printable version. Share with the system sheet if available. This picture will travel: design it like a poster.
3. The dawn shot (CINEMA K) is prepared as a sequence and finished in prompt 11.

## Done when
- The moment of sitting makes people laugh, then stop laughing.
- The letter can be written, stamped, stored, downloaded and read back, by keyboard, with a screen reader, and on a phone.
- ≤ 600 KB and ≤ 150 draw calls per room. `npm run check` passes.

## Git
`git pull --rebase`, commit, push (or pull request if you work in parallel): `korsi lelli mezelou ma jewch w jweb lel 2046`
