import type { RoomConfig } from '../../kit'

// Team 2 (To IA or not to BE). Change freely: this file belongs to your room.
export const config: RoomConfig = {
  roomId: 'salle-2',
  accent: 'sea',
  spawn: { position: [0, 1.7, -4.6], target: [0, 1.2, 0.5] },
  levels: {
    facile: { answers: 5, hints: true },
    moyen: { answers: 6, hints: false },
    difficile: { answers: 8, hints: false },
  },
  tutorial: [
    'L’inspecteur Quartier vous soupçonne d’être une IA.',
    'Répondez à ses questions, de 5 à 8. L’aiguille du soupçon bouge à chaque réponse.',
    'Vous pouvez quitter l’interrogatoire à tout moment. Tous les verdicts valident l’épreuve.',
  ],
  voices: ['s2-1', 's2-2', 's2-3', 's2-4', 's2-5', 's2-6', 's2-human', 's2-ai', 's2-unsure', 's2-end', 'quiz-1', 'quiz-2', 'unlock-2'],
}
