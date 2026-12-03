# Brief: room 1, Le Salon de la Roulette

Start in ten minutes: run `npm install && npm run dev`, open `/dev/salle/1`, play the example in `Project.tsx`, then replace it.

## 1. Official challenge text

# Défi CGI : All in sur l'expérience utilisateur
Source : https://www.nuitdelinfo.com/defis/01a231bc-3fea-7c6d-a36e-69908c2c7d69
Thème : Ergonomie et accessibilité. Lots : 500 €, 200 €, 100 € en chèques-cadeaux.

## Mission
Intégrez à votre projet de la Nuit de l'Info une fonctionnalité originale inspirée de l'univers du casino. Roulette, jetons, cartes, jackpot, bluff, probabilités... À vous de détourner ces mécaniques pour enrichir l'expérience de vos utilisateurs.

## Éléments attendus
- Être directement intégrée au projet principal.
- Apporter une réelle valeur ajoutée à l'utilisateur.
- Exploiter au moins une mécanique inspirée du casino.
- Intégrer intelligemment une composante d'intelligence artificielle.
- Ne faire intervenir aucun argent réel.

Attention : ajouter une machine à sous dans un coin du site ne suffira pas. La fonctionnalité doit avoir du sens dans l'application.

Pistes données : roue qui personnalise l'expérience, jetons qui récompensent l'apprentissage, cartes à retourner avec une IA qui adapte leur contenu, IA qui bluffe, conseille ou joue contre l'utilisateur, jeu de probabilités qui rend un concept intuitif, TCG sur le thème du site.

## Notation
- Pertinence : la fonctionnalité a du sens et apporte quelque chose.
- Intégration : elle fait partie du projet principal.
- Mécanique casino : bien exploitée et détournée de façon originale.
- Composante IA : utile et bien pensée, pas seulement décorative.
- Qualité de l'expérience : design, fluidité, clarté.
- Qualité technique : code et choix d'architecture.
- Bonus Casino : +1 point par référence supplémentaire au thème (easter eggs, page 404, mode aléatoire, avatars, sons...).
- Bonus démo : +1 point si le projet est exécutable ou en ligne.

## 2. Checklist of every required element

- [ ] Directly integrated into the museum: the roulette is the door of wing 1, and its prize is a real memory room.
- [ ] Real value for the visitor: the wheel hides a **year**, and winning it opens the memory of that year. Learning to read the clue is the point.
- [ ] Casino mechanic exploited and twisted: a real roulette (bets on number, colour, even/odd) where the odds of the hidden year are shown honestly and **rise from 0 % to 100 %** when the visitor does the hidden action.
- [ ] Smart AI component: the croupier comments each spin and, on easy and medium levels, rephrases the clue more clearly after each miss. On the hard level it never helps (server rule). It never knows the action itself.
- [ ] No real money anywhere, no encouragement to gamble: the visitor bets time.
- [ ] Quality of experience: design, fluidity, clarity, keyboard.
- [ ] Bonus casino (+1 each): 404 « Rien ne va plus » (done in the core), dealer sounds, a chip as the ticket punch, easter eggs.
- [ ] Bonus demo: online on Vercel.

## 3. The concept

A low octagonal salon, curtains and mirrors, one green-shaded lamp. The wheel is sunk in the floor, 4 m wide (the lead builds it; your project lives on the `table` surface).

**Game** (from `reference/idee-salle-1-roulette.txt`). A full casino roulette with a hidden year in it. The year has a **clue** pointing to an **action** the visitor can do in the salon (for example: put out the green lamp, bet on the number of the year's last digit three times, look in the mirror). The year starts with 0 % chance of coming out. Doing the action raises it to 100 %. When it comes out, call `ctx.complete({ note: 'L’année 2009 est sortie.' })`: the core opens the memory.

**Levels.** Easy: the AI croupier points to the clue early and rephrases it after each miss. Medium: each missed spin makes the clue a little clearer. Hard: no help at all.

**AI.** `ctx.askAI('croupier', { level, spin, hintStage, lastBet, outcome, actionDone, clue? })` → `{ remark, hint }`. `hintStage` 0 to 3 is yours to raise. Send the **clue** you show, never the action. `hint` is always `null` on the hard level and when `hintStage` is 0. Offline, the scripted croupier (`core/aiFallback.ts`) gives the same shape.

**Contract.** `ctx.complete(result?)` ends the trial (calling it twice changes nothing). The final quiz is **off** by default: the trial itself is the test. `config.stage` says where your project sits on screen: stay inside `safeArea`.

## 4. Place in the story (docs/DIRECTION.md is the truth)

The whole site is the visitor's **memory** of a museum visited in 2046: *Dernier Croissant*, le musée des réussites de l'Humanité, 2006 to 2046. Selma, the curator (« Guide 100 % humaine »), is seen only from behind; her voice guides everything. Each trial is a door with a crescent: winning it sets your value 0 → 1 and opens the first memory room of your wing (Les Hasards heureux); visiting it opens the second (La Vie connectée).
Mood: wonder, curiosity, tenderness. The museum is about **successes**: never cynical, never a horror game. Visitor text in French with accents; no exclamation marks in system text; no emoji.

## 5. Recorded lines (use them exactly)

| ID | When | Text |
|---|---|---|
| `s1-in` | Enters Le Salon de la Roulette | Le salon de la roulette. Une année est cachée dans la roue. |
| `s1-win` | The year comes out | Elle est tombée. Allez voir ce qu’elle cache. |
| `unlock-1` | A trial is won, a memory door opens | Une porte s’ouvre. Vous l’entendez ? |
| `quiz-1` | An optional trial quiz opens | Une dernière question avant de sortir. Elle demande de la mémoire. |
| `quiz-2` | Optional quiz failed | Presque. Respirez, et recommencez. |

Use `ctx.speak(id)`. Extra lines: `ctx.say('…')` (short, one idea per line, no exclamation marks).

## 6. Three levels

| | Facile | Moyen | Difficile |
|---|---|---|---|
| Clue | Shown at once, the croupier points to it | Shown, clearer after each miss | Shown once, never repeated |
| AI hints | `hintStage` rises fast | Rises one step per miss | Always `null` |

The visitor can change the level at any time (`ctx.level` changes): read it, don't cache it.

## 7. Tutorial (20 seconds at most)

Shown the first time by the core from `config.tutorial`, and again with the "?" button. Three short steps at most.
