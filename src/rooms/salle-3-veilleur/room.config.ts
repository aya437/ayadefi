import type { RoomConfig } from '../../kit'

// Team 3 (Data Detective). Change freely: this file belongs to your room.
export const config: RoomConfig = {
  roomId: 'salle-3',
  accent: 'violet',
  spawn: { position: [0, 2, -5], target: [0, 1.2, 0] },
  levels: {
    facile: { highlightFaulty: true, explainSteps: true },
    moyen: { highlightFaulty: false, explainSteps: true },
    difficile: { highlightFaulty: false, explainSteps: false },
  },
  tutorial: [
    'Le Veilleur calcule un indice d’oubli à partir de ses relevés.',
    'L’un de ses chiffres est faux : trouvez lequel, puis rejouez le calcul.',
    'Décidez : corriger, ou garder le doute. Dites pourquoi.',
  ],
  voices: ['s3-1', 's3-2', 's3-3', 's3-alert', 's3-4', 's3-5', 's3-6', 'quiz-1', 'quiz-2'],
}
