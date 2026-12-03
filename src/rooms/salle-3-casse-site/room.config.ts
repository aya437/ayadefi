import type { RoomConfig } from '../../kit'

// Team 3 (Capgemini, Casse-site). Change freely: this file belongs to your room.
export const config: RoomConfig = {
  roomId: 'salle-3',
  accent: 'violet',
  spawn: { position: [0, 2, -5], target: [0, 1.2, 0] },
  levels: {
    facile: { ballSpeed: 0.8, paddle: 1.3, toughBricks: 0, comebacks: 0 },
    moyen: { ballSpeed: 1, paddle: 1, toughBricks: 6, comebacks: 1 },
    difficile: { ballSpeed: 1.3, paddle: 0.75, toughBricks: 12, comebacks: 3 },
  },
  tutorial: [
    'Ce mur est fait du pire du web de 2026.',
    'Renvoyez la balle avec la raquette : ← et →, ou la souris.',
    'Cassez tout. Quelque chose est caché derrière la dernière brique.',
  ],
  voices: ['s3-in', 's3-lamp'],
  stage: { surface: 'wall', safeArea: { top: 0.12, right: 0.1, bottom: 0.12, left: 0.1 } },
  quiz: false,
}
