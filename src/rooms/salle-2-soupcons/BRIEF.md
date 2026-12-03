# Brief: room 2, Le Bureau des Soupçons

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
- [ ] Character: suspicious, teasing, able to bounce back; humour that evolves with the conversation; jabs at answers, contradictions and the situation, **never at the person**.
- [ ] The visitor can **leave at any time**: « Quitter l'interrogatoire » always visible.
- [ ] Investigates: remembers earlier answers, comes back to contradictions, sets traps, reacts to what was really said.
- [ ] Justifies suspicions: a visible file fills with clues; a suspicion needle moves with each answer, with a reason.
- [ ] **Acknowledges uncertainty**: verdict human / AI / uncertain, with a percentage, the three strongest reasons, and one reason it may be wrong.
- [ ] Typing clues (time, pasted text) announced before starting, can be turned off, treated as weak clues (dictation must not be accused).
- [ ] Any verdict passes the trial. The line `s2-end` always closes the scene.

## 3. The concept

A film-noir office: one lamp, two chairs, blinds made of moonlight, a wall of photographs joined by red thread.

**Game.** Inspecteur Quartier suspects the visitor of being an AI. 5 to 8 answers (by level), then an automatic verdict. A visible file fills with clues, and a suspicion needle moves with each answer, with its reason.

**AI.** `ctx.askAI('inspecteur', { limit, answers })` → `{ reply, question, suspicion, reason, contradiction, tooPerfect, clue, verdict }`. Send the whole answer list each turn (the server keeps nothing). Show AI text as plain text. Offline, the scripted detective (`core/aiFallback.ts`) asks 8 questions including a contradiction trap on question 5.

**Recorded lines vs AI text.** Use `ctx.speak` for fixed moments (`s2-1` entry, `s2-2` tutorial, `s2-3` between answers, `s2-4` too perfect, `s2-5` contradiction, `s2-6` leaving reminder, verdict lines, `s2-end`). The AI's own replies go through `ctx.say(text, 'Inspecteur Quartier')`.

**Privacy.** Tell the visitor their answers are sent to an AI service and not stored; ask them not to enter personal information.

## 4. Place in the story

The visitor wakes up in a museum shaped like a neuron, at night. Three crescent rooms still have light; each protects a memory. Passing your trial (trial + final quiz) awakens two rooms of your branch: `passe-2` (reCAPTCHA, 2007) and then `futur-2` (2039, ten seconds a day save dying languages).
Mood: wonder and curiosity first, then a small unease. Lune, the guide, is gentle, a bit funny, and slightly wrong: she avoids some questions. Never use fear for its own sake.

## 5. What Lune and the others say here (recorded lines, use them exactly)

| ID | When | Text |
|---|---|---|
| `s2-1` | Enters room 2 | Asseyez-vous. Inspecteur Quartier. On me signale une intelligence artificielle dans ce musée. Et vous, vous arrivez pile maintenant. |
| `s2-2` | Room 2 tutorial | Je pose les questions, vous répondez. Vite et mal, de préférence. Les machines répondent trop bien. |
| `s2-3` | Between two answers | Hmm. Intéressant. Je note. |
| `s2-4` | An answer that looks too perfect | Très belle réponse. Trop belle. Personne ne parle comme ça avant un café. |
| `s2-5` | A contradiction found | Ah. Tout à l'heure, vous disiez le contraire. J'adore ce moment. |
| `s2-6` | Reminder that leaving is allowed | Vous pouvez partir quand vous voulez. C'est exactement ce que ferait un coupable, mais vous pouvez. |
| `s2-human` | Verdict: probably human | Verdict. Vous êtes probablement humain. Toutes mes condoléances. |
| `s2-ai` | Verdict: probably an AI | Verdict. Je vous soupçonne d'être une machine. Je peux me tromper. Ça m'est arrivé une fois. |
| `s2-unsure` | Verdict: uncertain | Verdict. Je n'en sais rien. Et croyez-moi, ça me coûte de le dire. |
| `s2-end` | Always after the verdict | Une dernière chose. Il y a bien une IA dans cette pièce. Et plus j'y pense, moins je suis sûr que ce soit vous. |
| `quiz-1` | Any final quiz opens | Une dernière serrure. Elle ne demande pas de la chance. Elle demande de la mémoire. |
| `quiz-2` | Quiz failed | Presque. Respirez, et recommencez. |
| `unlock-2` | Room 2 value becomes 1 | Encore une lumière. C'est drôle. Je croyais avoir perdu celle-là. |

Use `ctx.speak(id)`. Extra lines: `ctx.say('…')` (short, simple, one idea per line).

## 6. Three levels

| | Facile | Moyen | Difficile |
|---|---|---|---|
| Trial | 5 answers, the detective explains each clue | 6 answers | 8 answers, sharper traps |
| Hints | Offered early | One, on request | None |
| Final quiz | 3 questions, free retries | 4, one mistake | 5, no mistakes, optional timer |

The visitor can lower the level at any time (`ctx.level` changes): read it, don't cache it.

## 7. Tutorial (20 seconds at most)

Shown the first time by the core from `config.tutorial`, and again with the "?" button. Current text:

```ts
tutorial: [
    'L’inspecteur Quartier vous soupçonne d’être une IA.',
    'Répondez à ses questions, de 5 à 8. L’aiguille du soupçon bouge à chaque réponse.',
    'Vous pouvez quitter l’interrogatoire à tout moment. Tous les verdicts valident l’épreuve.',
  ],
```
