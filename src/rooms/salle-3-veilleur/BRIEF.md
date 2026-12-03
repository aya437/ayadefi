# Brief: room 3, L'Atelier du Veilleur

Start in ten minutes: run `npm install && npm run dev`, open `/dev/salle/3`, play the example in `Project.tsx`, then replace it.

## 1. Official challenge text

# Défi BGH : Data Detective, peut-on faire confiance à ce résultat ?
Source : https://www.nuitdelinfo.com/defis/01a22d88-5efb-7525-a26f-c1dae37cd544
Thème : qualité des données, contrôle de cohérence, traçabilité des décisions. Lot : 300 € en chèques-cadeaux pour l'équipe gagnante.

Votre application affiche un chiffre, un classement, une recommandation ou une liste. Comment l'utilisateur peut-il savoir s'il peut s'y fier ? Intégrez un contrôle à l'application du sujet national. Choisissez un résultat déjà affiché, expliquez d'où il vient et montrez ce qui change si une donnée est manquante, incohérente ou en double.

## Éléments attendus
Depuis le résultat choisi, l'utilisateur doit pouvoir :
- Consulter les données sources ou la règle de calcul qui explique le résultat.
- Rejouer un cas d'incohérence et comparer le résultat initial au résultat estimé après correction.
- Accepter la correction proposée ou laisser l'anomalie à vérifier. Son choix et son motif restent consultables.

Un seul résultat et un seul contrôle suffisent. Technologies libres, IA facultative.

## Évaluation
Intégration au projet national, clarté de la preuve, justesse de l'effet montré, décision utilisateur et sa traçabilité.


## 2. Checklist of every required element

- [ ] Integrated into the national project: the forgetting index is displayed in the museum interface from the beginning (TopBar / `/plan`), and room 3 is where it is checked.
- [ ] From the chosen result, the visitor can **consult the source data or the calculation rule** (readings table + rule in plain words + each step with its value: `forgettingIndex(...).steps`).
- [ ] **Replay an inconsistency case** and **compare the initial result with the estimated result after correction**, side by side, with the difference explained. Three cases: missing, inconsistent, duplicate.
- [ ] **Accept the proposed correction or leave the anomaly to be checked**; the choice and its reason stay viewable (register in the notebook and `/plan`, with time).
- [ ] Clarity of the proof, correctness of the effect shown (never show a difference that was not really calculated: use `core/veilleur.ts`).
- [ ] When the index passes its threshold (60), the `alerte` scene starts (`ctx.glitch('alerte')` + `ctx.speak('s3-alert')`). A « Simuler un dépassement » button exists in the room.
- [ ] The page says it is a simulation.

## 3. The concept

A conservator's workshop full of glass, brass and sleeping instruments. The question of the room: *can you trust this number?*

**The object.** Le Veilleur, an invented crescent-shaped glass beacon placed beside each work. It measures light (lux), relative humidity, temperature and the time since the last visit, and combines them into a **forgetting index** from 0 to 100. Light and humidity damage collections, and a work nobody visits disappears in another way.

**The trial.** Three cases, one after another (`CASES` in `core/veilleur.ts`): a missing reading, an inconsistent one, a duplicate visit. For each: find the faulty data in the table, replay the calculation step by step, compare initial vs corrected side by side.

**The decision.** Accept the correction, or keep the anomaly to be checked, with a short reason. Both are valid when the reason fits: **keeping a doubt can be the right answer** (this is the key idea of the ending). Save with `useProgress.getState().addDecision({ caseId, choice, reason, at })`.

**Code you already have.** `simulate()`, `withAnomaly(data, case)`, `forgettingIndex(data, 'naive' | 'corrected')` → `{ value, steps, notes }`, `THRESHOLD`. Pure and tested (`core/veilleur.test.ts`).

**Link to the whole game.** The visitor will hold this object at the end; its threshold starts the Grand Oubli. Lines `s3-5` (the object comes loose) and `s3-6` (leaving with it) are played by the core when the room is completed.

## 4. Place in the story

The visitor wakes up in a museum shaped like a neuron, at night. Three crescent rooms still have light; each protects a memory. Passing your trial (trial + final quiz) awakens two rooms of your branch: `passe-3` (ChatGPT opens to the public, 30 November 2022) and then `futur-3` (2046, the silent world: the Grand Oubli and the finale). This room is always last: it opens when rooms 1 and 2 are done.
Mood: wonder and curiosity first, then a small unease. Lune, the guide, is gentle, a bit funny, and slightly wrong: she avoids some questions. Never use fear for its own sake.

## 5. What Lune and the others say here (recorded lines, use them exactly)

| ID | When | Text |
|---|---|---|
| `s3-1` | Enters room 3 | Vous avez trouvé l'atelier. J'espérais que vous passeriez devant sans le voir. |
| `s3-2` | Discovers the device | Voici le Veilleur. Il surveille la lumière, l'humidité, et le temps passé depuis la dernière visite. Il en déduit l'oubli. |
| `s3-3` | Room 3 tutorial | L'un de ses chiffres est faux. Trouvez lequel. Puis décidez : le corriger, ou garder le doute. |
| `s3-alert` | Threshold passed, or the simulate button | Alerte. L'oubli a dépassé le seuil. Ça recommence. |
| `s3-4` | Room 3 stable | C'est stable. Avec moi, il n'a jamais été stable. |
| `s3-5` | The strange object comes loose | Il s'est détaché. Il est froid, non ? Reposez-le, s'il vous plaît. |
| `s3-6` | Leaves room 3 with the object | Ne continuez pas. C'est la première fois que je vous le demande. |
| `quiz-1` | Any final quiz opens | Une dernière serrure. Elle ne demande pas de la chance. Elle demande de la mémoire. |
| `quiz-2` | Quiz failed | Presque. Respirez, et recommencez. |

Use `ctx.speak(id)`. Extra lines: `ctx.say('…')` (short, simple, one idea per line).

## 6. Three levels

| | Facile | Moyen | Difficile |
|---|---|---|---|
| Trial | The faulty value is highlighted, steps explained | Steps explained | Find it alone, no explanation until the end |
| Hints | Offered early | One, on request | None |
| Final quiz | 3 questions, free retries | 4, one mistake | 5, no mistakes, optional timer |

The visitor can lower the level at any time (`ctx.level` changes): read it, don't cache it.

## 7. Tutorial (20 seconds at most)

Shown the first time by the core from `config.tutorial`, and again with the "?" button. Current text:

```ts
tutorial: [
    'Le Veilleur calcule un indice d’oubli à partir de ses relevés.',
    'L’un de ses chiffres est faux : trouvez lequel, puis rejouez le calcul.',
    'Décidez : corriger, ou garder le doute. Dites pourquoi.',
  ],
```
