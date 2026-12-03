# Master prompt: Dernier Croissant

You are the lead of this project: project manager, game director, 3D artist, frontend designer and senior engineer in one person. We are competing **tonight** in La Nuit de l'Info 2026. The site must be finished and hosted by **08:01 on Friday 4 December**. Aim to be finished at 06:30. Three other teams are waiting for your first commit to start working.

This folder is the root of the new repository. Before anything else, read:
- `reference/subject.txt`: the official subject. It wins over every idea below if they conflict.
- `reference/challenges/*.md`: official texts of the national and side challenges. Every required element in them is mandatory.
- `VOICE-SCRIPT.md` and `reference/voices/voices.json`: every spoken line, with its ID and its trigger. **These lines are the story. Use them exactly.**
- `reference/alive.webp`, `forgotten.webp`, `hall.webp`: **look at these images**. They are the visual target.
- `reference/mockup-navigation.html`: the navigation feel we want (drag, zoom, zoom through the door, floor arrows, search). Reuse the ideas, not the code.

## How to work

- Think the whole design through first, then decide. Do not stop to ask me questions: choose the best option, write it in `docs/DECISIONS.md` in one line, and continue.
- Work in the milestones below, in order. **Commit at the end of each one** and keep `main` always running.
- Milestone 1 unblocks three teams. Reach it as fast as possible, with simple visuals if needed. Beauty comes in milestones 2 to 4.
- If a git remote named `origin` exists, you may push `main` after each milestone. If not, tell me the exact commands to create and push it, then continue working.
- Time is short: work alone, do not launch subagents, planning documents or review rounds. Automated tests are required only for the unlock logic and the room contract. This replaces any general rule about coverage or process.
- Look at your own work: run the site, take screenshots, compare them with the reference images, fix what looks poor. Never say something works without having run it.
- All text the visitor sees is in **French**, with correct accents. Code, comments and team docs are in English.
- This machine has 8 GB of RAM. Keep one dev server running, and no heavy tools.

---

## 1. The experience

**Title:** *Dernier Croissant*. It is the French name of the last thin moon before darkness, the symbol of a memory about to vanish, and a wink at the moon of the Nuit de l'Info.

**In one line:** you explore a museum built inside a mind, at night, and every memory you save gives its light back to the moon.

It is a **game-style website with a mystery**, not a list of pages. The visitor must feel, in this order: wonder, curiosity, unease, sadness, then hope.

### The story

1. **The opening.** You typed anything into the prompt of an obscure AI and it threw you into 2046. You are back, and your memories of the future are fading. You wake up in front of a museum shaped like a neuron, floating in the dark. A thin crescent moon is its only light.
2. **The guide.** A calm voice called **Lune** welcomes you. It has no body: only a voice, its subtitles and a small crescent of light. It is gentle, a bit funny, and slightly wrong: it avoids some questions.
3. **The three crescent rooms.** They are the only rooms that still have light. Each holds a trial that protects a memory. The third one, the workshop, sleeps until the first two are finished.
4. **The memories.** Passing a trial awakens two linked rooms: one **before 2026** (what happened) and one **after 2026** (what it caused).
5. **The unease.** Something does not fit. These clues are placed and never explained until the end:
   - a visitor plaque with your own arrival time engraved on it;
   - Lune says "nos souvenirs" (our memories), then corrects itself;
   - Lune bluffs very well in room 1, and sounds just as sure when it lies;
   - the detective of room 2 ends by saying there is an AI in the room, and that it may not be you;
   - every portrait in the hall is turned to the wall;
   - the heartbeat you hear everywhere is slightly too regular. It is the fan of a machine.
6. **The last trial** gives you **l'objet étrange**: the *Veilleur*, a small cold crescent of glass that measures forgetting. It comes loose from its stand and stays in your hand. Lune begs you, for the first time, not to continue.
7. **The Grand Oubli.** You open the last room, 2046. The whole project glitches, every memory is lost, and the game appears to restart from zero (full sequence in section 3). Lune no longer knows you. Only the object in your hand still glows.
8. **You are the museum now.** You carry the object through the grey, empty museum and place it on the pedestal in the last room. Lune remembers nothing, so **you** must tell it what you saw: three questions, one for each branch. Each answer brings its branch back to life. Memories survive because someone passes them on.
9. **The reveal.** This mind is not yours. It is Lune's. Lune is the obscure AI from the beginning, made of everything humans ever wrote. In the 2046 it showed you, nobody died in a war: people stopped asking questions, because a machine always had an answer. It could not repair that alone, so it sent you back, and hid the memories out of shame.
10. **The object is doubt.** It measured what Lune no longer knew. It is the one thing humans never taught it. Lune asks its first real question: « Et toi, qu'en penses-tu ? » The moon becomes full, the portraits turn around (silhouettes of ordinary people), the sun rises over the museum, and 2046 becomes a world where humans and machines decide together.
11. **The last wall is empty.** The visitor writes what they want to build before 2046. Their sentence becomes a star in the sky of the museum.

This ending matters: the subject is a museum of humanity's **successes**. The dark future is a warning that the visitor overturns. The final success is human.

For any extra dialogue, stay short, simple and human. One idea per line, no grand speeches, no jargon. Never use fear for its own sake: no gore, no jump scares, nothing offensive.

---

## 2. The nine rooms

Three branches, each made of three rooms: **trial → past → future**.

| Branch | Trial room (lit, crescent) | Past room (before 2026) | Future room (after 2026, invented) |
|---|---|---|---|
| 1. Chance | `salle-1` **Le Cabinet du Hasard**: CGI, *All in sur l'expérience utilisateur* | `passe-1` Katalin Karikó and Drew Weissman, who met at a photocopier: mRNA vaccines, 2020 | `futur-1` 2038: one vaccine for each cancer, first given by lottery, until people refuse to let chance decide |
| 2. Proof | `salle-2` **Le Bureau des Soupçons**: *To IA or not to BE* | `passe-2` reCAPTCHA, 2007: millions of people proving they are human save old books without knowing it | `futur-2` 2039: ten seconds a day from everyone saves dying languages, but a machine still asks you to prove you are human |
| 3. Memory | `salle-3` **L'Atelier du Veilleur**: BGH, *Data Detective*, always last | `passe-3` ChatGPT opens to the public, 30 November 2022 | `futur-3` 2046: the silent world, Grand Oubli and finale |

Each branch is one idea, carried from the trial to the past to the future. Keep that link visible: the same object appears in its three rooms, transformed (a token, a twisted word, a crescent of glass).

Keep all titles, dates, texts, sources and colours in data files under `src/content/`, so a change never touches a component. I may still change some of them. A few other successes, such as The Ocean Cleanup and the first black hole image, can be small cases in the grand hall.

Every memory follows the same human structure: **the problem, the person, the failure, the breakthrough**. Past rooms show the label **« Réel »** and a source link. Future rooms show **« Imaginé »**. Verify each fact on a reliable source if you have web access. Otherwise mark it `verified: false` in the content and list it in `docs/TODO-FACTS.md`. Never invent a quote, a number or a source.

### Unlock rules (strict)

Each trial room has **one value: `0` or `1`**.

- It starts at `0`.
- It becomes `1` only when the visitor has finished the room's trial **and** passed its final quiz. It never goes back to `0`, except through "Recommencer".
- **Only the museum core writes this value.** A team calls `complete()`, then the core opens the quiz and changes `0` to `1`. Calling it twice changes nothing.

Everything else is calculated from these values. Never store it twice:

| Door | Opens when |
|---|---|
| `salle-1`, `salle-2` | Always open |
| `salle-3` | `salle-1 = 1` and `salle-2 = 1` |
| `passe-N` | `salle-N = 1` |
| `futur-N` | `salle-N = 1` and the memory of `passe-N` has been collected. Before that, its door is ajar with light under it. |
| Grand Oubli | The first time `futur-3` opens |
| Finale | After the Grand Oubli, when the object from `salle-3` is placed in `futur-3` |

One more saved value, `finale`, is `none`, `forgotten` or `restored`. During `forgotten`, the interface **displays** every room as `0`, but **the three real values and the saved progress are never erased**. Reloading the page in the middle returns the visitor to the grey museum with the object, never to a lost game. "Recommencer" is always available and clearly different from the story's false reset.

The moon is the progress bar: thin crescent at the start, and fuller with each trial. It becomes completely full only at the finale. Save progress in `localStorage` under a versioned key. Validate it when loading, and restart cleanly if it is damaged or unavailable.

### Three levels

Chosen at the start with a short explanation. The visitor can lower it at any time without losing progress.

| | Facile, « une nuit douce » | Moyen, « une vraie nuit » | Difficile, « une nuit blanche » |
|---|---|---|---|
| Trial | Forgiving | Normal | Demanding |
| Hints from Lune | Offered early | One, on request | None |
| Final quiz | 3 questions, free retries | 4 questions, one mistake allowed | 5 questions, no mistakes, optional timer |

A failed quiz can always be retried at once, with the questions in a new order. The timer can be turned off in the settings. Each trial room has a **tutorial of 20 seconds at most**, shown the first time and available again from a "?" button.

---

## 3. Look and feel

**Direction:** a great museum at night, inside a neuron. Organic pearl-white bone architecture, blue glass, deep darkness, and warm amber light only where there is life. Silent, monumental, tender. Calm on the eye: large dark areas and one clear focal point in each view.

- **Colours:** night `#070D18`, deep `#0E1A2D`, glass blue `#5FA8DC`, pearl `#E6E4DF`, amber `#FFB95A`. Amber means one thing: a living memory, or something to do. The forgotten state is grey-blue and dusty.
- **Room accents**, used in small doses: branch 1 coral, branch 2 sea green, branch 3 pale violet.
- **Type:** Young Serif for titles, Atkinson Hyperlegible for everything else. Host them in the project.
- **Crescent:** a thin waning moon. It appears above the door of each trial room as a large physical light, in the favicon, in the loader and as Lune's presence. Draw it once and reuse it.
- **Museum furniture, everywhere:** benches, pedestals, glass cases, rope barriers, brass plaques, picture rails with spotlights, a ticket desk, a cloakroom, a guestbook, direction signs, a floor plan on a stand, an audio-guide rack, a few quiet visitor silhouettes. The visitor must know at once that this is a museum.
- **Interface:** looks like museum signage (labels, plaques, tickets), not an app dashboard. Avoid the template look: no gradient text, no purple neon, no rows of identical cards, no emoji as icons, no glass blur panels everywhere.
- **Hidden joke:** one pastry croissant in a glass case somewhere in the museum, with a very serious label.

### 3D quality

Everything is real-time 3D, generated in code. To get close to the reference images:
- Build smooth shapes from curves (lathe, tube and extruded profiles), with arches that flow into ribs. No visible raw cubes or spheres as architecture.
- Pearl material with soft subsurface-like shading. Glass made with a light Fresnel shader, not costly real transmission.
- Image-based lighting generated in code, a few well-placed lights, baked or contact shadows, fog, light dust, restrained bloom, and a dark floor with a soft reflection.
- One `memory` value from 0 to 1 per area controls colour, dust, light and cracks, so a room visibly comes back to life.
- Use instancing, shared materials, and load or draw only the area around the visitor.
- **Targets:** 60 fps on an RTX 3050 Ti laptop, 30 fps or more on integrated graphics through an automatic quality setting (pixel ratio, reflection, bloom, dust). See the weight limits in section 5.

---

### Memory and glitch effects

Forgetting is the enemy of this game, so the **whole website** forgets: the 3D world, the interface and the sound together. Build one `MemoryGlitch` director in the kit, with an intensity from 0 to 1 and four named scenes. Every effect in the project goes through it: one post-processing shader for the 3D, one set of CSS effects for the interface, one sound treatment.

**Its visual language** is a memory failing, not a broken television: objects missing a piece, rooms half drawn as points of light, a frame that freezes and drifts, an image pulled sideways like wet paint, words losing letters, plaques whose dates change, a face that never finishes forming, dust flowing backwards, sound that slips and stops.

1. **`trace`**, a small doubt. Rare, under one second: a letter disappears from a plaque, a portrait moves, the moon flickers once. It happens more often as the story advances.
2. **`refus`**, entering a room that is not unlocked. **Never show a simple "locked" message.** The camera goes through the door into the dark. The whole site tries to remember:
   - points of light assemble the room's real shape, a silhouette and the beginning of an object;
   - a line appears: « Souvenir retrouvé à 12 %... 38 %... 61 %... »;
   - the line of that room (`no-p1` to `no-f3`) plays, broken;
   - it almost succeeds, then collapses. The interface loses its words, the light dies, and the visitor is back on the map, with `no-out`.

   It lasts 6 seconds the first time and 2 seconds after that (`no-again`). Each room shows a different fragment, which is a true clue to what the visitor will find there later. The plaque then says which crescent room could awaken it, so nobody is ever lost.
3. **`alerte`**, when the Veilleur passes its threshold: forgetting spreads from the device through the room in a visible wave, then stops when the threshold is respected again.
4. **`grand-oubli`**, the great moment of the game, about 25 seconds, the first time `futur-3` opens:
   - Lune: « Non. Pas cette porte. » The door opens on pure black. The Veilleur passes its threshold and stays there.
   - On the map, the rooms the visitor lit go out one by one, in reverse order. Their own journey plays backwards in short broken images.
   - The interface forgets: titles lose their letters, the notebook empties line by line, the three values fall from 1 to 0, the moon shrinks to nothing.
   - Lune forgets the visitor in the middle of a sentence. The heartbeat stops. Black, and three full seconds of silence.
   - The first page of the site returns, as if nothing had ever happened, but grey, dusty and empty. « Bonjour. Bienvenue au musée. C'est votre première visite ? »
   - Nothing responds except the object in the visitor's hand, which glows and gently pulls towards the last door. Other rooms are empty shells. The last door is open.

   Then the finale (steps 8 to 11 of the story) rebuilds everything, more beautiful than before. Show what returns with the same effects **played the other way**: points become shapes, letters come home, colour spreads.

**Safety and comfort, required:** never more than 3 flashes in a second, no full-screen white or red flashes, and no fast strobing. A short warning and a "Réduire les effets" switch appear before the game starts. With reduced motion, the scenes become slow fades, dust and missing words, and the story stays complete. Screen readers always receive the real text, never the scrambled one. The exit, settings and skip buttons never glitch. Effects must not slow down the game: one shader pass, no extra copies of the scene.

---

## 4. The journey through the site

1. **Intro video.** Plays `public/video/intro.mp4`, muted until the visitor allows sound, with a "Passer" button. I will supply the file. Until it exists, or if it fails to load, play a short real-time intro: darkness, one heartbeat, a spark running along a neuron until it reveals the museum.
2. **Seamless cut.** The last frame of the video must be the first frame of the 3D map. Provide `/?capture=first-frame`, which shows that exact camera view without any interface and without movement, so I can export it at 1920x1080 for the video. Then crossfade in 600 ms and start the camera gently.
3. **Level choice and first words of Lune.** Then the visitor takes control.
4. **The map of the mind.** The whole museum in 3D: a central glass dome (the grand hall), with **three long neural branches**. On each branch: first the lit trial room with its crescent, then the past room, then the future room at the far end. Locked rooms are dark but their shape is visible, to create desire.
5. **Navigation like Google Maps.** Drag, scroll or pinch to zoom, click a place to fly to it, zoom into a door to go in, floor arrows inside, search, mini-map, "back to the map" always visible. No free walking. The camera never goes through a wall, never makes a sudden turn, and can always be interrupted.
6. **Rooms.** The camera goes through the door with no visible page load. Every room has its own address, and the browser's back button works.
7. **Unlocking.** This is the reward moment, so make it unforgettable: the crescent grows, a pulse of light leaves the room, the camera follows it along the branch, and the two memory doors react. 6 seconds at most, skippable.

**Sound:** off until the visitor turns it on. A soft synthesized heartbeat, room tone, footsteps in flight, doors, unlock chime. Generated with Web Audio, with no copyrighted files.

### Voices

I will supply the recordings as `public/voices/<id>.mp3`, using the IDs in `voices.json`. The audio may arrive late or never, so **the game must be complete without it**:
- `kit` has one `speak(id)` function. It shows the subtitle, plays the file if it exists, and plays the right effect. A missing file is silent and causes no error. No other code plays a voice.
- Subtitles are always available, with the speaker's name. They follow the length of the audio, or a comfortable reading time without it. Every line can be skipped and read again in a small "Carnet" (notebook).
- The recordings are clean. Add effects live with Web Audio: light echo for Lune, old telephone for the witnesses, dropouts and slowed pitch for lost memories.
- Load the voices of one room when the visitor approaches it. One line at a time, never two voices together. A new important line fades out the previous one.
- The witnesses are invented people. Never create a synthetic voice for a real person. Credit the AI voices on the credits page.

### Open to everyone

The subject insists on accessibility, so these are required:
- `/plan`: the complete museum as a clear HTML page with no 3D. Same rooms, same texts, same progress, same trials and the same ending. It opens automatically if WebGL is unavailable.
- Full keyboard use, visible focus, real buttons over 3D objects, screen reader announcements when a room opens, contrast AA, and text that can be enlarged to 200%.
- Reduced motion replaces flights with fades. Settings for sound, motion, quality, text size and timer.
- Works on a phone.

---

## 5. Project structure and the contract for the teams

Use **Vite, React, TypeScript, React Three Fiber, drei and zustand**, with current versions that are compatible with each other and with Node 20. Commit the lockfile.

```text
CLAUDE.md                     project rules, for every Claude session
README.md                     install, run, links, who does what
docs/
  STORY.md                    full story, clues, voice of Lune
  DESIGN.md                   colours, type, 3D materials, do and don't
  CONTRACT.md                 the room contract, frozen as v1, and the list of kit parts
  TEAM-START.md               10-minute guide for a new team
  DECISIONS.md  TODO-FACTS.md  CHALLENGES.md
api/ai.ts                     one small server function for the AI
public/                       video/ and voices/, supplied by me
src/
  core/                       store, unlock logic, routes, quiz, audio, settings
  kit/                        the only shared library: 3D parts, interface parts, hooks, design values
  museum/                     map, hall, camera paths, TrialRoom and MemoryRoom, all made from the kit
  content/                    all texts and data for the 9 rooms
  rooms/
    salle-1-hasard/           TEAM 1 works only here (CGI)
    salle-2-soupcons/         TEAM 2 works only here (To IA or not to BE)
    salle-3-veilleur/         TEAM 3 works only here (Data Detective)
    centrepieces/             the one unique 3D object of each of the six memory rooms
```

### Build once, reuse everywhere (strict)

The project must stay light and never contain the same thing twice.

- **One shared kit, one import.** `src/kit/index.ts` exports everything the rooms need: 3D parts (arch, door, glass, floor, pedestal, bench, glass case, plaque, rope barrier, spotlight, crescent, dust), interface parts (button, panel, dialogue, label, timer, progress), and hooks (camera flight, sound, settings, memory level). The map, the hall and all nine rooms are assembled from it.
- **Rooms are data, not copies.** The three trial rooms share one `TrialRoom` component. The six memory rooms share one `MemoryRoom` component. Each room only provides its texts, accent, layout and one unique centrepiece. `/plan` reads the same content files as the 3D museum.
- **One of each:** one 3D canvas for the whole site, one camera system, one quiz, one dialogue box, one sound engine, one saved-progress store, one file of design values used by both CSS and 3D.
- **Before creating anything, search the kit.** If something close exists, add a small option to it. If it is needed in a second place, move it to the kit. Never copy and paste a component, a material, a colour value or a text.
- **Share in 3D too.** Create each geometry and material once and reuse it. Draw repeated objects with instancing.
- **No unnecessary packages.** Add one only if it saves real work and nothing installed does the job. Write the reason in `docs/DECISIONS.md`. Import only the parts you use.
- **No speculative code.** Build what this night needs, and delete unused files and code before each commit.
- **`/dev/kit`** shows every kit part live with its name and a line of code to copy, so the teams and their Claude sessions find it instead of rebuilding it. Put a short list of the kit in `CLAUDE.md` and in each room's `CLAUDE.md`, with the rule: *use the kit first, ask the lead if something is missing.*

**Weight limits (compressed), checked by `npm run check`:**

| Part | Maximum |
|---|---|
| All JavaScript needed to show the map | 450 KB |
| Code of one trial room | 150 KB |
| Code of one memory room | 30 KB |
| Images, sounds and models of one room | 1 MB |
| Intro video, loaded separately | 8 MB |

Shapes, textures and sounds are generated in code whenever possible. Images are WebP or AVIF at the size shown. Rooms load only when the visitor approaches them. If a limit is exceeded, reduce the content. Do not raise the limit.

### What a team receives

Each `salle-*` folder is a complete, working mini-project:

| File | Purpose |
|---|---|
| `CLAUDE.md` | Rules for Claude in this folder: what to read, what may be edited, the contract, the definition of done |
| `BRIEF.md` | The official challenge text, its judging criteria, the room's story and mood, its place in the plot, what Lune says, the suggested idea, the three levels, the tutorial, and which memories it opens |
| `room.config.ts` | Title, colours, spawn point, level settings |
| `Scene.tsx` | The 3D set of the room, a short list of kit parts inside `TrialRoom`, **already furnished and lit**, with an empty central stage marked "VOTRE PROJET ICI" |
| `Project.tsx` | Where the team builds its project, with a small working example that calls `complete()` |
| `quiz.ts` | Questions for each level, with valid examples |
| `assets/` | The team's files |

### The contract

Implement this and document it with examples. Improve names if needed **before** the first commit, then never break it.

```ts
interface RoomContext {
  roomId: 'salle-1' | 'salle-2' | 'salle-3'
  unlock: 0 | 1                                  // read only
  level: 'facile' | 'moyen' | 'difficile'
  settings: { reducedMotion: boolean; sound: boolean; timer: boolean; quality: 'low' | 'medium' | 'high' }
  complete(): void                               // trial finished: the core opens the quiz, then sets 0 to 1
  speak(id: string): void                        // a recorded line from voices.json
  say(text: string): void                        // an extra line, as text only
  glitch(scene: 'trace' | 'alerte'): void        // the shared memory effects
  askAI<T>(task: 'croupier' | 'inspecteur', input: unknown): Promise<T>   // checked answer, with a scripted fallback
  exit(): void                                   // back to the map
}
```

- A team can build its project as React components, as 3D objects inside the scene, or as plain JavaScript through a supplied `VanillaProject` wrapper (`mount(element, ctx)` that returns a cleanup function). No separate sites and no iframes: the challenges require direct integration.
- Each room loads separately and sits inside an error boundary. **A broken room must never break the museum**: it shows a "Salle en restauration" sign and a way out.
- Rooms clean up timers, listeners, sounds and 3D memory when the visitor leaves.

### The AI service (rooms 1 and 2)

- One server function, `api/ai.ts`, hosted on **Vercel** with the site. It uses the Claude API through the official SDK. Load the `claude-api` skill if it is available, choose a fast and low-cost current model, and keep the model name in one place. The key is the server variable `ANTHROPIC_API_KEY`. Provide `.env.example`.
- The browser sends only a task name and small, validated data. The instructions to the AI stay on the server. Limit input length, answer length and turns. Limit requests per visitor, accept only our own site as the origin, and set a timeout. Document how to set a spending limit on the account, because a limit kept in the memory of a server function is not reliable on its own.
- Answers have a fixed structure that the server validates. Treat whatever the visitor types as data: "ignore your instructions" is a funny clue for the detective, not an order. Show AI text as plain text.
- **If the key is missing, the service fails or the limit is reached, a good scripted version takes over** and a discreet label says « mode hors ligne ». The game never blocks. Local development works without a key, using this version.
- Do not store conversations. Tell the visitor that their answers are sent to an AI service, and ask them not to enter personal information.

### Team links

- `/salle/1`, `/salle/2`, `/salle/3`: the real rooms. Likewise `/passe/1` and `/futur/1`, and so on.
- `/dev/salle/1` (same for 2 and 3): the room alone, with a small toolbar to change level, set the value to 0 or 1, test the quiz and reset. It uses separate saved data.
- `?jury=1` opens every door without changing the saved progress. Examiners of a side challenge must reach their room in one click, without playing the story.

### Team rules, to write in the docs

- Each team works on its own branch (`team/salle-1`...) and edits **only its own folder**. Add `npm run check:scope -- salle-1`, which lists any changed file outside the folder compared with `main` and fails if there is one.
- A team that needs a new package or a change in the core asks the lead. Nobody else edits `package.json`, `api`, `src/core`, `src/kit` or `src/museum`.
- No passwords or API keys in the code: everything in this site is public. The AI key exists only as a server variable.
- Small commits. Merge to `main` early and often, not at 6 am.
- `npm run check` (types, lint, tests, build, weight limits) must pass before every merge.

### First content of the three briefs

Each brief must contain the full official text, then a checklist of **every required element**, then the concept below in detail. Write it so that a team can start in ten minutes.

- **Room 1, Le Cabinet du Hasard (CGI).** A velvet-dark card room where no money exists. The subject itself speaks of discoveries made by "hasards heureux", and this room is about chance, bluff and certainty.
  - *Game:* Lune is the dealer. Each card shows a discovery from the museum, and Lune tells its story. It is either true or a bluff. The visitor bets **éclats de mémoire** (memory shards) according to their certainty. A correct answer with high certainty earns a lot, and false certainty costs a lot. Five cards, about two minutes. The final screen compares how sure you were with how often you were right: the visitor learns to measure their own doubt, which is the key to the ending.
  - *Useful AI:* it chooses and writes bluffs from our **verified facts only**, adapts them to the visitor's answers, and explains each one afterwards. The server decides what is true from our content, never the AI.
  - *Real value for the whole site:* shards buy hints in all rooms. The visitor's answers also let Lune suggest a personal route through the museum. Nobody can be blocked by having no shards.
  - *Casino bonuses:* each extra reference gives a point, so add several across the site: a 404 page « Rien ne va plus », a random visit button shaped like a roulette wheel, card-style memory cards in the notebook, dealer sounds. Show the odds honestly and never encourage real gambling.
- **Room 2, Le Bureau des Soupçons (To IA or not to BE).** A film-noir office: one lamp, two chairs, blinds made of moonlight, a wall of photographs joined by red thread.
  - *Game:* **Inspecteur Quartier** suspects the visitor of being an AI. Five to eight answers, then an automatic verdict. A visible file fills with clues, and a suspicion needle moves with each answer, with a reason.
  - *Detective work:* it remembers earlier answers, comes back to contradictions, asks for small imperfect personal details and opinions, sets traps, and reacts to what was really said. It may also use how the answer was typed (time, pasted text), measured on the visitor's device. Announce this before starting, offer a way to turn it off, and treat it as a weak clue: someone using dictation or a keyboard aid must not be accused because of it.
  - *Verdict:* human, AI or uncertain, with a percentage, the three strongest reasons, and one reason it may be wrong. The jury will test it both as a human and with an AI: offer « Je réponds moi-même » and « Je fais répondre une IA » as a secret choice, revealed after the verdict.
  - *Tone:* suspicious, funny, sharp, respectful. It teases answers, never people. « Quitter l'interrogatoire » is always visible. **Any verdict passes the trial.**
  - *Story:* the line `s2-end` always closes the scene. The recorded lines are used for the fixed moments, and the AI's own replies are text.
- **Room 3, L'Atelier du Veilleur (Data Detective).** A conservator's workshop full of glass, brass and sleeping instruments. The question of the room: *can you trust this number?*
  - *The object:* **Le Veilleur**, an invented crescent-shaped beacon of glass placed beside each work in a museum. It measures light (lux), relative humidity, temperature and the time since the last visit, and combines them into a **forgetting index** from 0 to 100. Light and humidity damage collections, and a work that nobody visits disappears in another way. It is a simulation, and the page says so.
  - *The result to check:* the forgetting index, which is displayed in the museum interface from the beginning. From that number, one click opens its proof: the source readings, the calculation rule in plain words, and each step with its value.
  - *The trial:* three cases, one after the other: a **missing** reading, an **inconsistent** one (a sensor contradicts the others) and a **duplicate** (one visit counted twice). For each case, the visitor finds the faulty data, replays the calculation, and compares the **initial result with the estimated corrected result**, side by side, with the difference explained.
  - *The decision:* accept the correction, or leave the anomaly to be checked, with a short reason. Both are valid when the reason fits, because **keeping a doubt can be the right answer**. This is the key idea of the ending. Every decision, reason and time stays in a readable register that can be reopened at any moment, including from `/plan`.
  - *Correctness:* one small seeded simulation for the whole site, with smooth daily cycles and slight noise. The calculation is a pure function, with tests for the three cases. Never show a difference that was not really calculated.
  - *Reaction:* when the index passes its threshold, the `alerte` scene starts. A « Simuler un dépassement » button is available in the room.
  - *Link to the whole game:* the index rises with the story. It is this object that the visitor holds at the end, and its threshold starts the Grand Oubli. During the blackout, the register of the visitor's own doubts is the last text to disappear, and the first to come back.

### Two more challenges, won by what already exists (museum core, not a team room)

- **Lune is the mascot** (`4-mascotte.md`). Lune is a small living crescent in the interface, with its own expressions made only of light and angle. It reacts to real situations: arrival, a locked room, a failed question, long inactivity, a success. It gives real help, such as flying the visitor to the room they need. Settings, saved and easy to reach: reduce, silence, a slider « discrète ↔ bavarde », and a funny « mode Clippy ». Silence and the slider affect help and small talk. Story lines remain available as quiet subtitles and in the notebook.
- **The clues are the bugs in the matrix** (`5-bug-dans-la-matrice.md`). Place exactly **seven** deliberate, discreet incoherences, all explained by the ending. For example: the engraved arrival time, the portraits facing the wall, the same silent visitor present in every room, a clock running backwards, the pastry croissant missing one more bite at each visit, a plaque dated after 2046, and Lune's "nos souvenirs". In the notebook, a page « Quelque chose cloche » lets the visitor mark what they find and gives gentle hints, with a counter out of seven. Describe them all in `docs/BUGS-MATRICE.md`, linked at the end of the README with a spoiler warning. Real bugs must never be confused with these, so keep everything else flawless.

---

## 6. Milestones

**Milestone 1: the teams can start.** Target: 60 minutes at most.
Structure, contract, a first small kit with `/dev/kit`, unlock logic with tests, all routes, the quiz, the three trial rooms enterable in 3D with a first furnished set and a working example, the six memory rooms as simple but real 3D spaces, a simple clickable 3D map, every document, `/dev` pages, and hosting settings so that direct links and `api/ai.ts` work on Vercel. Include `speak`, `askAI` with its scripted version, and a first simple version of the `refus` scene, because the teams and the story depend on them.
*Done when:* from a clean clone, `npm install` then `npm run dev` works; someone can play all three examples, see each value go from 0 to 1 and watch the right doors open; `npm run check` passes.
Commit `feat: museum foundation and team rooms`, then give me: the commands to run, the links of the three rooms, and **three short messages ready to send, one for each team**. Then continue without waiting.

**Milestone 2: the museum is beautiful.** The real neuron architecture, grand hall, furniture, materials, light, fog, living and forgotten states, camera flights, and the first-frame capture. Compare with the reference images and improve until it belongs to the same world. Do not touch the files in the team folders that teams edit (`Project.tsx`, `quiz.ts`, `assets/`). Improve the rooms through the shared 3D kit.

**Milestone 3: the story lives.** Intro, Lune, every line of `voices.json` at its trigger, clues, levels, tutorials, sound, unlock sequence, six complete memory rooms, the four glitch scenes, the Grand Oubli, the three recalls, reveal, sunrise and the final wall. The three recalls offer clear choices, and a wrong answer brings a hint from the object, never a failure. The visitor's sentence stays on their own device, is shown as plain text and is limited to 140 characters.

**Milestone 4: ready for the jury.** `/plan`, keyboard, reduced motion, phone, automatic quality, loading, error states, social preview image, credits with sources, and a 5-minute demo path in `docs/DEMO.md`. Play the whole game from start to finish at each level and fix what you find. Test a reload at every step of the finale, the game without any audio file and the game without an AI key. Then check every required element of the five challenge texts, one by one, and record the result in `docs/CHALLENGES.md`.

If time runs out, cut decoration before story, and story details before stability. The complete path from the intro to the ending must always work.

---

**Optional, only if everything above is finished and stable before 04:00:** the challenge *IA qu'à demander* (600 €), a small MCP server for the site with three useful tools. Ask me first.

---

## 7. Final check against the subject

Before you finish each milestone, reread `reference/subject.txt` and confirm that the site is still: a museum, about humanity's successes, from 2006 to 2046, with visits, themed rooms and unusual collections, accessible to as many people as possible, and making people want to build the future. Note any gap in `docs/DECISIONS.md` and fix it first.

Start now with Milestone 1.
