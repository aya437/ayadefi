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
    'L’inspecteur Turing-46 vérifie que vous êtes humain.',
    'Répondez à ses questions, de 5 à 8. L’aiguille du soupçon bouge à chaque réponse.',
    'Vous pouvez partir à tout moment. Quel que soit le verdict, le tampon vous laisse passer.',
  ],
  voices: ['s2-in', 's2-ask', 's2-end', 'unlock-1'],
  stage: { surface: 'desk', safeArea: { top: 0.16, right: 0.08, bottom: 0.16, left: 0.08 } },
  quiz: false,
}
