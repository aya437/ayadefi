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
- `POST /api/salle-2/confess` — Corps `{ sessionId, confession: "human" | "ai" }` (réaction finale après verdict pour le test du jury).
- `POST /api/salle-2/quit` — Corps `{ sessionId }`. Permet de **quitter l'interrogatoire à tout moment**.
- `POST /api/salle-2/inspecteur` — Endpoint sans état compatible avec le contrat `InspecteurInput` / `InspecteurOutput` de `src/core/aiSchema.ts`.
