import type { RoomConfig } from '../../kit'

// Team 2 (To IA or not to BE). Change freely: this file belongs to your room.
export const config: RoomConfig = {
  roomId: 'salle-2',
  accent: 'sea',
  spawn: { position: [0, 1.7, -4.6], target: [0, 1.2, 0.5] },
  levels: {
    facile: { answers: 6, hints: true },
    moyen: { answers: 6, hints: false },
    difficile: { answers: 6, hints: false },
  },
  tutorial: [
    'L’inspecteur Turing-46 vous teste en 6 tours : pièges, mini-jeux et archives.',
    'Ouvrez le Journal du Musée à tout moment pour vérifier les faits réels.',
    'Vous pouvez quitter l’interrogatoire quand vous voulez. Tout verdict vous laisse passer.',
  ],
  voices: ['s2-in', 's2-ask', 's2-end', 'unlock-1'],
  stage: { surface: 'desk', safeArea: { top: 0.16, right: 0.08, bottom: 0.16, left: 0.08 } },
  quiz: false,
}
