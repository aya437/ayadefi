# Brief: room 2, Le Poste de Contrôle

Start in ten minutes: run `npm install && npm run dev`, open `/dev/salle/2`, play the example in `Project.tsx`, then replace it.

## 1. Official challenge text

# Défi Deliwrapp & Co : To IA or not to BE
Source : https://www.nuitdelinfo.com/defis/01a2373e-64ec-7a4d-9ba9-07f7565ccfb7
Thème : IA chatbot. Lot : un kit Raspberry Pi 4.

Une IA vous interroge. Elle vous soupçonne d'être une IA. À vous de lui faire changer d'avis.

Intégrez à l'application web du sujet principal un chatbot chargé de démasquer les intelligences artificielles qui se cachent parmi ses visiteurs. Votre détective numérique devra être perspicace, drôle et incisif. Il observe les réponses, cherche les incohérences, lance des piques et mène son enquête jusqu'à un verdict argumenté.

## Mission
Une conversation courte dans laquelle le chatbot essaie de déterminer si les réponses sont rédigées par un humain ou produites par une IA. Le visiteur peut répondre lui-même ou faire répondre une IA pour tromper le détective. La partie dure **cinq à huit réponses** du visiteur, avec une **conclusion automatique**.

## Ton
Du caractère : soupçonneux, taquin, capable de rebondir. L'humour sert l'interrogatoire et évolue avec la conversation. Les piques ciblent les réponses, les contradictions et la situation de jeu. Il reste respectueux et évite les attaques personnelles. Le visiteur peut **quitter à tout moment**.

## Évaluation
Le jury testera en répondant lui-même, puis en utilisant une IA. Il examinera la capacité à enquêter, à justifier ses soupçons et à **reconnaître ses incertitudes**. Faites douter le visiteur. Faites rire le jury. Essayez de démasquer la machine.

## 2. Checklist of every required element

- [ ] Chatbot integrated into the museum (this room), not a separate site.
- [ ] A short conversation of **5 to 8 answers**, then an **automatic verdict**.
- [ ] The detective tries to determine if the answers are written by a human or produced by an AI.
- [ ] The visitor can answer themselves or make an AI answer: offer « Je réponds moi-même » / « Je fais répondre une IA » as a secret choice, revealed after the verdict.
- [ ] Character: suspicious, teasing, able to bounce back; humour that evolves; jabs at answers, contradictions and the situation, **never at the person**.
- [ ] The visitor can **leave at any time**: a way out is always visible.
- [ ] Investigates: remembers earlier answers, comes back to contradictions, sets traps, reacts to what was really said.
- [ ] Justifies suspicions: a visible file fills with clues; a suspicion needle moves with each answer, with a reason.
- [ ] **Acknowledges uncertainty**: verdict human / AI / unsure, with a percentage, the three strongest reasons, and one reason it may be wrong.
- [ ] Typing clues (time, pasted text) announced before starting, can be turned off, treated as weak clues.
- [ ] **Any verdict passes the trial**. The line `s2-end` closes the scene, then `ctx.complete()`.

## 3. The concept

A narrow frontier booth at night: a window, queue ropes for nobody, one desk lamp, a wall clock, the empty chair across the desk, and **the stamp**. Your project lives on the `desk` surface.

**Game** (from `reference/idee-salle-2-turing-46.txt`, adapted). Inspecteur Turing-46 checks that the visitor is human before letting them into the archives of 2046. 5 to 8 answers by level, then the automatic verdict and the stamp. Questions can lean on the museum's own memories (lockdowns of 2020, the generative AI of the 2020s, the 20-watt brain).

**AI.** `ctx.askAI('inspecteur', { limit, answers })` → `{ reply, question, suspicion, reason, contradiction, tooPerfect, clue, verdict }`. Send the whole answer list each turn (the server keeps nothing). Show AI text as plain text, through `ctx.say(text, 'Inspecteur Turing-46')`. Offline, the scripted inspector asks 8 questions including a contradiction trap on question 5.

**Privacy.** Say that answers are sent to an AI service and not stored; ask the visitor not to enter personal information.

**Contract.** `ctx.complete(result?)` ends the trial (calling it twice changes nothing). The final quiz is **off** by default: the trial itself is the test. `config.stage` says where your project sits on screen: stay inside `safeArea`.

## 4. Place in the story (docs/DIRECTION.md is the truth)

The whole site is the visitor's **memory** of a museum visited in 2046: *Dernier Croissant*, le musée des réussites de l'Humanité, 2006 to 2046. Selma, the curator (« Guide 100 % humaine »), is seen only from behind; her voice guides everything. Each trial is a door with a crescent: winning it sets your value 0 → 1 and opens the first memory room of your wing (La Pièce vide); visiting it opens the second (Vingt Watts).
Mood: wonder, curiosity, tenderness. The museum is about **successes**: never cynical, never a horror game. Visitor text in French with accents; no exclamation marks in system text; no emoji.

## 5. Recorded lines (use them exactly)

| ID | When | Text |
|---|---|---|
| `s2-in` | Enters Le Poste de Contrôle | Inspecteur Turing-46. Asseyez-vous. Je vérifie que vous êtes humain. |
| `s2-ask` | Between two questions | Question suivante. Sans réfléchir, si possible. |
| `s2-end` | The stamp falls, any verdict | Tamponné. Humain ou pas, vous pouvez passer. |
| `unlock-1` | A trial is won, a memory door opens | Une porte s’ouvre. Vous l’entendez ? |
| `quiz-1` | An optional trial quiz opens | Une dernière question avant de sortir. Elle demande de la mémoire. |
| `quiz-2` | Optional quiz failed | Presque. Respirez, et recommencez. |

Use `ctx.speak(id)`. Extra lines: `ctx.say('…')` (short, one idea per line, no exclamation marks).

## 6. Three levels

| | Facile | Moyen | Difficile |
|---|---|---|---|
| Answers | 5, each clue explained | 6 | 8, sharper traps |

The visitor can change the level at any time (`ctx.level` changes): read it, don't cache it.

## 7. Tutorial (20 seconds at most)

Shown the first time by the core from `config.tutorial`, and again with the "?" button. Three short steps at most.
