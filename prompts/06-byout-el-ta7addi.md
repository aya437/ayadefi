# Prompt 06: the three trial rooms, ready for the teams

> **Brain decision (overrides this prompt where they differ):** the visitor is inside a human brain dressed as a museum. Read the top note and §2b, §4b, §7b of `docs/DIRECTION.md`. Trial rooms are synapse chambers: on `complete()` the strongest impulse leaves the room, races through the passage beside the visitor and opens the next `Synapse` door.

You build three film sets and leave an empty stage in each. The teams' projects arrive later in their own folders. **You do not build the projects.** You make it impossible for them to look out of place.

**Read:** `docs/DIRECTION.md` §2 to 5, `docs/CINEMA.md` E, `docs/CONTRACT.md`, `reference/defis/*`, `reference/idee-salle-1-roulette.txt`, `reference/idee-salle-2-turing-46.txt`.

## Do
1. **Three sets** from CINEMA E: Salon de la Roulette, Poste de Contrôle, Atelier de Casse. Own shape, materials, lamp, floor sound and disturbing detail each. Nothing shared except the kit. Delete the old round vault shell.
2. **The play stage.** At the PLAY station the camera locks and the team's `Project` fills the screen, aligned to the 3D surface (`stage.surface` gives a CSS `matrix3d`, or a plain full-screen layer with the set dimmed behind). **No side panel, no frame.** Provide to every team: CSS variables and fonts, `Button`, `Subtitle`, sounds, a safe area, leaving at any time (Échap), pause when the tab is hidden.
3. **A placeholder in each** that looks intentional (« Le croupier n'est pas encore arrivé »), and in dev a button that calls `complete()`.
4. **What happens when `complete()` is called**: the sound stops, the crescent over the door fills, the ticket is punched, the floor thread runs out of the room, and a door that was a wall opens to the first memory. 6 s, skippable, unforgettable. For trial 3, the last brick falls and **the lamp** (make it once as `kit/three/Lampe`, prompts 08 and 11 reuse it) rolls out to the visitor's feet; they pick it up, and it stays in the corner of the screen.
5. **Write the brief of each team** in its folder (`BRIEF.md` + `CLAUDE.md`), complete enough that their Claude session needs nothing else: story moment, challenge rules and judging points, contract, look, sounds, levels, what is forbidden, files they may touch, how to test alone at `/dev/salle/N`, definition of done. Defaults, which a team may change:
   - **Salle 1, the roulette (CGI).** Normal wheel 0 to 36, no money: you play memory tokens you cannot lose. One year is hidden: **2012**, in pocket 12. Its real chance is 0 % until the visitor does the right action, then 100 %. Hint: « Cette année-là, un jouet a appris à voir. » Action: put your token **on the old game controller on the shelf**, not on the cloth (graphics cards made for games trained AlexNet). Then the ball falls in 12, the 12 becomes 2012, and you are carried to the first memory, *Les Hasards heureux*. Easy: the AI croupier notices you hesitate and looks towards the shelf. Medium: after each lost spin it rewrites the hint, clearer. Hard: no hint, but it still talks and reacts. Ordinary spins are worth something: each pocket gives a 10-word true story of a lucky accident. Show the odds honestly. Easter eggs count in the score: list ten casino references for them to place, including the 404 page.
   - **Salle 2, Turing-46 (Deliwrapp).** A suspicious, funny, respectful inspector in 2046 interviews the visitor about the *Museum Journal 2006–2046*. 6 answers (5 easy, 8 hard), then an automatic, justified verdict: humain, IA, or « je ne sais pas ». Always says what it is unsure about. Never rewards the "right" answer. Any verdict opens the door. Quit at any time. Typing speed and paste are weak clues, announced, and can be refused. Covid is treated with care. Levels change his character: kind, meticulous, impossible.
   - **Salle 3, Casse-site (Capgemini).** A brick breaker where the bricks are **the worst of the 2026 web**: cookie banner, « 12 personnes regardent cette offre », infinite scroll, notification request, autoplay video, unsubscribe maze, captcha. Each breaks in its own way and insults you politely. The ball is a paper ball. Cracks show the museum behind. The last brick holds the lamp. Must be playable with keyboard, pointer and touch, and explained in a 5-minute demo.
6. `npm run check:scope` for each team, and a one-page `docs/TEAM-START.md`: clone, branch, run, test, pull request.

## Done when
- With only the placeholder, each set is a place you want to enter. Shots and walk strips checked.
- A teammate can start from the folder alone. `npm run check` passes.

## Git
`git pull --rebase`, commit, push: `byout el ta7addi 7adhrin, el jma3a tnajjem tebda`
