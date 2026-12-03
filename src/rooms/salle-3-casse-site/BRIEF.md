# Brief: room 3, L’Atelier de Casse

Start in ten minutes: run `npm install && npm run dev`, open `/dev/salle/3`, play the example in `Project.tsx`, then replace it.

## 1. Official challenge text

# Défi Capgemini : Casse-site
Source : https://www.nuitdelinfo.com/defis (hub UPPA, Département Informatique)
Thème : Fun. Lots en cartes cadeaux Amazon : 100 €, 60 €, 40 €.

Pourquoi risquer de casser son clavier quand on peut démolir tout un site web ? Alors que les jeux deviennent toujours plus complexes, il est parfois bon de revenir aux classiques. Cette fois-ci, nous vous proposons de revisiter le célèbre casse-briques.

Votre mission : créer votre propre interprétation du concept. Que les briques représentent des éléments du site, des données, ou tout autre chose sortie de votre imagination, tout est permis. De même, libre à vous de rester fidèle aux codes du genre ou de les détourner complètement mais assurez-vous que votre réalisation n'intègre aucun contenu inapproprié ou offensant.

Nous évaluerons l'originalité de votre approche, la qualité de la réalisation, les mécaniques proposées ainsi que le plaisir général qui se dégage du projet. Les sujets seront présentés durant 5 minutes devant au moins 2 examinateurs afin d'être évalués aussi objectivement que possible.

Une seule règle : nous voulons casser quelque chose.

## Éléments attendus
Une solution déjà hébergée et intégrée au défi national. Vous serez jugés sur l'inventivité de votre visualisation, son fonctionnement avec la source choisie et l'amusement global qui ressort de votre projet.

## 2. Checklist of every required element

- [ ] Integrated into the museum: the workshop is the door of wing 3, it opens only after trials 1 and 2 (« il faut deux lumières »).
- [ ] Our own take on the brick breaker: the bricks are **the worst of the 2026 web** (cookie walls, autoplay videos, endless pop-ups, fake download buttons, infinite scroll). Breaking them frees the page underneath.
- [ ] One rule respected: **we break something**. Every hit visibly breaks a piece of interface.
- [ ] Mechanics: paddle, ball, bricks with different behaviours (a pop-up that comes back once, a cookie banner that splits in two, a « newsletter » brick that follows the ball).
- [ ] Fun: sound, juice (shake, dust, chains), a clear end.
- [ ] **The last brick hides the lamp**: when it breaks, call `ctx.complete({ score })`. The core plays `s3-lamp` and gives the visitor the 20 W lamp (`lampFound`).
- [ ] Nothing offensive, no real brand names or logos on the bricks.
- [ ] Hosted and integrated in the national project (Vercel).

## 3. The concept

A demolition workshop: concrete, chains, work lamps on stands, dust. **The wall itself** is the subject: a wall of windows, banners and buttons from 2026. Your project lives on the `wall` surface.

**Game.** A brick breaker where the wall is a web page. Keyboard (← →, Space) and mouse/touch. Three levels change ball speed, brick strength and the number of « comeback » bricks. When the last brick breaks, a small clear bulb with no wire falls out, still warm, filament shaped like a crescent, engraved « 20 W ». That is the lamp of the whole story: do not show it yourself beyond that moment; call `ctx.complete()` and the core takes over.

**No AI is required** in this room.

**Contract.** `ctx.complete(result?)` ends the trial (calling it twice changes nothing). The final quiz is **off** by default: the trial itself is the test. `config.stage` says where your project sits on screen: stay inside `safeArea`.

## 4. Place in the story (docs/DIRECTION.md is the truth)

The whole site is the visitor's **memory** of a museum visited in 2046: *Dernier Croissant*, le musée des réussites de l'Humanité, 2006 to 2046. Selma, the curator (« Guide 100 % humaine »), is seen only from behind; her voice guides everything. Each trial is a door with a crescent: winning it sets your value 0 → 1 and opens the first memory room of your wing (La Chaise de 2100); visiting it opens the second (La Chambre forte).
Mood: wonder, curiosity, tenderness. The museum is about **successes**: never cynical, never a horror game. Visitor text in French with accents; no exclamation marks in system text; no emoji.

## 5. Recorded lines (use them exactly)

| ID | When | Text |
|---|---|---|
| `s3-in` | Enters L’Atelier de Casse | L’atelier de casse. Ici, on a le droit de tout démolir. |
| `s3-lamp` | The last brick breaks, the lamp appears | Une ampoule, sans fil. Gardez-la. Elle est à vous. |
| `quiz-1` | An optional trial quiz opens | Une dernière question avant de sortir. Elle demande de la mémoire. |
| `quiz-2` | Optional quiz failed | Presque. Respirez, et recommencez. |

Use `ctx.speak(id)`. Extra lines: `ctx.say('…')` (short, one idea per line, no exclamation marks).

## 6. Three levels

| | Facile | Moyen | Difficile |
|---|---|---|---|
| Ball | Slow, wide paddle | Normal | Fast, narrow paddle |
| Bricks | One hit each | Some need two | Comeback bricks, moving bricks |

The visitor can change the level at any time (`ctx.level` changes): read it, don't cache it.

## 7. Tutorial (20 seconds at most)

Shown the first time by the core from `config.tutorial`, and again with the "?" button. Three short steps at most.
