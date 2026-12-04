# Backend Node.js — Salle 2 : Le Poste de Contrôle (« To IA or not to BE »)

Backend autonome en **Node.js + TypeScript** (sans dépendance supplémentaire : `node:http`, `node:crypto`, `@anthropic-ai/sdk` déjà présents dans `package.json`).

## Démarrer le serveur Node

```bash
# Mode hors-ligne (moteur médico-légal français complet, sans clé API)
npx vite-node src/rooms/salle-2-soupcons/backend/start.ts

# Mode IA en direct (avec votre clé Anthropic)
ANTHROPIC_API_KEY=sk-ant-... npx vite-node src/rooms/salle-2-soupcons/backend/start.ts
```

Port par défaut : `3001` (configurable via `PORT`).

## Endpoints JSON (Français)

- `GET /api/salle-2/health` — Statut du serveur et mode actif (`anthropic` ou `offline-forensic`).
- `GET /api/salle-2/journal?turn=1..6` — Renvoie les entrées du Journal du Musée (`../journalEvents.json`) pour le bouton **"Consulter le Journal"**. Ajouter un événement dans `journalEvents.json` l'expose automatiquement ici.
- `POST /api/salle-2/start` — Corps `{ level?: "facile" | "moyen" | "difficile" }`. Démarre une session de **6 tours stricts** (Niveau 1 IA Générative, Niveau 2 Quiz Corona, Niveau 3 Transports 2038).
- `POST /api/salle-2/answer` — Corps :
  ```json
  {
    "sessionId": "...",
    "answer": "Réponse du visiteur",
    "quizOption": "C",
    "telemetry": { "ms": 6200, "pasted": false, "pasteCount": 0, "pastedChars": 0, "keystrokes": 45 }
  }
  ```
  - Au tour 3 (Quiz Corona), `quizOption` (`"A" | "B" | "C"`) est requis en plus du texte libre.
  - La télémétrie anti-IA (`pasted`, `ms`, `keystrokes`) est analysée silencieusement.
  - Au tour 6, `status` passe automatiquement à `"completed"` et `verdict` contient le verdict argumenté (`HUMAIN CERTIFIÉ`, `IA ROGUE SUSPECTÉE`, `DOUTE PERSISTANT`, score `0..100`, résumé médico-légal, 3 indices, 1 part de doute).
- `GET /test` — Interface de test interactive complète (questions, 8 mini-jeux, 8 puzzles et bouclier du Journal).
- `POST /api/salle-2/confess` — Corps `{ sessionId, confession: "human" | "ai" }` (réaction finale après verdict pour le test du jury).
- `POST /api/salle-2/quit` — Corps `{ sessionId }`. Permet de **quitter l'interrogatoire à tout moment**.
- `POST /api/salle-2/inspecteur` — Endpoint sans état compatible avec le contrat `InspecteurInput` / `InspecteurOutput` de `src/core/aiSchema.ts`.

## Stratégie de détection, moteur utilisé et limites

### 1. Stratégie de détection
L’Inspecteur Turing-46 mène un interrogatoire strict en **6 tours** (3 niveaux progressifs reliés au Journal du Musée 2006–2046) combinant trois axes :
- **Pièges linguistiques et contradictions** : questions appelant une réponse évidente en 1 à 6 mots ou une contrainte stricte (mots interdits, 3 secondes), repérage des tics de LLM (« il est intéressant de noter », « premièrement / deuxièmement », « ça dépend », « en tant qu’IA »), des réponses trop longues ou trop lisses, et des contradictions entre niveaux (dont la confrontation avec sa propre réponse précédente au tour 6).
- **Épreuves comportementales (8 mini-jeux + 8 puzzles)** : mesure des temps de réaction (Blitz Vrai/Faux, Réflexe, Code César), détection des cadences métronomiques (écart < 45 ms entre essais), des résolutions parfaites instantanées (< 1,5 s), et du biais humain naturel (ex. séquences biaisées à *Pile ou Face* vs alternance équilibrée).
- **Télémétrie discrète et protection des archives** : détection silencieuse des événements `onPaste`, de la vitesse de frappe (`ms`, `keystrokes`) et des tentatives de copie, d’impression ou de perte de focus sur le Journal du Musée (`journalTamperCount`).

### 2. Modèle et moteur utilisés
L’architecture est **hybride** (Node.js + TypeScript) :
- **LLM principal** : API **Anthropic Claude** via `@anthropic-ai/sdk` (`claude-haiku-5-5` par défaut, configurable via `AI_MODEL`), avec isolation des réponses visiteur entre balises `<reponse>` contre les injections de prompt et transmission silencieuse de la télémétrie.
- **Moteur médico-légal local (`detectiveEngine.ts`)** : analyseur déterministe et scorable fonctionnant **en mode hors-ligne (`offline-forensic`)** sans clé API, et servant de repli automatique si le service externe est indisponible ou dépasse son délai.

### 3. Limites assumées
- **Accessibilité et outils d’aide** : une personne utilisant une dictée vocale, un lecteur d’écran ou un gestionnaire de presse-papiers peut déclencher les signaux de vitesse ou de collage ; ces indices sont donc pondérés et explicitement nuancés.
- **Contournement humain ou IA déguisée** : un humain très académique peut paraître suspect, tandis qu’une IA explicitement instruite d’écrire avec des fautes d’orthographe et de l’argot — ou un humain recopiant à la main les réponses d’une IA — peut réduire l’écart stylistique.
- **Limites navigateur sur le Journal** : les protections anti-copie, anti-impression et le floutage à la perte de focus dissuadent la capture rapide, mais aucun navigateur web ne peut bloquer à 100 % une capture matérielle ou un appareil photo externe.
- **Incertitude intégrée** : pour ces raisons, le verdict final (`HUMAIN CERTIFIÉ`, `DOUTE PERSISTANT`, `IA ROGUE SUSPECTÉE`) reste probabiliste et inclut systématiquement une **part de doute** argumentée.
