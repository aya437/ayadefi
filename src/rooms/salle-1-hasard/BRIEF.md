# Brief: room 1, Le Cabinet du Hasard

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

- [ ] Directly integrated into the main project (it is a room of the museum, no iframe, no separate site).
- [ ] Real added value for the visitor: learning to measure one's own doubt; shards buy hints in every room; Lune suggests a personal route from the answers.
- [ ] At least one casino mechanic: cards to turn, bets proportional to certainty, bluff, odds shown honestly.
- [ ] A smart AI component: the AI writes bluffs from **verified facts only** (`src/content/cards.ts`), adapts the dealer's remarks to the visitor's bets, explains each card. The game decides what is true, never the AI.
- [ ] No real money anywhere. No encouragement to gamble. Odds shown honestly.
- [ ] Quality of experience: design, fluidity, clarity (museum signage look, keyboard, French text).
- [ ] Bonus casino (+1 each): 404 « Rien ne va plus » (done in the core), roulette-shaped random visit button, card-style memory cards in the notebook, dealer sounds (`useSound()('card' | 'chip')`). Add more in your room.
- [ ] Bonus demo: online on Vercel.

## 3. The concept

A velvet-dark card room where no money exists. The subject speaks of discoveries made by « hasards heureux »: this room is about chance, bluff and certainty.

**Game.** Lune is the dealer. Each card shows a discovery from the museum and Lune tells its story: true, or a bluff. The visitor bets **éclats de mémoire** (memory shards) according to their certainty (1, 2 or 3). Right with high certainty earns a lot; false certainty costs a lot. Five cards, about two minutes. The final screen compares how sure the visitor was with how often they were right (a small calibration chart): the visitor learns to measure their own doubt, which is the key to the ending.

**AI.** `ctx.askAI('croupier', { cardId, truthful, history })` → `{ story, explain, remark }`. Choose `truthful` yourself (seeded random, about half the cards). Offline, the scripted version uses the bluffs written in `cards.ts`.

**Value for the whole site.** Add the shards with `useProgress.getState().addShards(n)` (ask the lead if you need another core helper). Shards buy hints in all rooms. Nobody can be blocked by having no shards. From the visitor's answers, suggest a personal route (`setRoute`).

**Scoring idea.** Bet b ∈ {1,2,3}: right → +b², wrong → −b² (show this rule on a brass plaque).

## 4. Place in the story

The visitor wakes up in a museum shaped like a neuron, at night. Three crescent rooms still have light; each protects a memory. Passing your trial (trial + final quiz) awakens two rooms of your branch: `passe-1` (Katalin Karikó and Drew Weissman, the photocopier, 2020) and then `futur-1` (2038, a vaccine for each cancer, first given by lottery).
Mood: wonder and curiosity first, then a small unease. Lune, the guide, is gentle, a bit funny, and slightly wrong: she avoids some questions. Never use fear for its own sake.

## 5. What Lune and the others say here (recorded lines, use them exactly)

| ID | When | Text |
|---|---|---|
| `s1-1` | Enters room 1 | Bienvenue au Cabinet du Hasard. Ici, on ne joue pas d'argent. On joue ce qu'on croit savoir. |
| `s1-2` | Room 1 tutorial | Je vous raconte une découverte. Elle est vraie, ou je bluffe. Misez vos éclats selon votre certitude. |
| `s1-3` | Room 1, good answer | Bien vu. Vous avez douté au bon moment. |
| `s1-4` | Room 1, wrong answer | Perdu. J'avais l'air sûre de moi, n'est-ce pas ? Méfiez-vous de ça. |
| `s1-5` | Room 1 finished | Vous savez ce que j'aime dans le hasard ? Je ne peux pas le prévoir. |
| `quiz-1` | Any final quiz opens | Une dernière serrure. Elle ne demande pas de la chance. Elle demande de la mémoire. |
| `quiz-2` | Quiz failed | Presque. Respirez, et recommencez. |
| `unlock-1` | Room 1 value becomes 1 | Vous sentez ? Quelque chose se rallume. |

Use `ctx.speak(id)`. Extra lines: `ctx.say('…')` (short, simple, one idea per line).

## 6. Three levels

| | Facile | Moyen | Difficile |
|---|---|---|---|
| Trial | 4 cards, true/false labels after each card explained in detail | 5 cards | 5 cards, more subtle bluffs |
| Hints from Lune | Offered early (`ctx.say`) | One, on request | None |
| Final quiz | 3 questions, free retries | 4, one mistake | 5, no mistakes, optional timer |

The visitor can lower the level at any time (`ctx.level` changes): read it, don't cache it.

## 7. Tutorial (20 seconds at most)

Shown the first time by the core from `config.tutorial`, and again with the "?" button. Current text:

```ts
tutorial: [
    'Lune raconte une découverte du musée. Elle est vraie, ou c’est un bluff.',
    'Misez de 1 à 3 éclats selon votre certitude.',
    'Juste et sûr de vous : vous gagnez gros. Faux et sûr de vous : vous perdez gros.',
  ],
```
