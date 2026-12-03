import type { RoomConfig } from '../../kit'

// Team 1 (CGI, All in sur l'expérience utilisateur). Change freely: this file belongs to your room.
export const config: RoomConfig = {
  roomId: 'salle-1',
  accent: 'coral',
  spawn: { position: [0, 2.2, -5.2], target: [0, 1.2, 0] },
  levels: {
    facile: { hintEvery: 1, startStage: 1 },
    moyen: { hintEvery: 1, startStage: 0 },
    difficile: { hintEvery: 0, startStage: 0 },
  },
  tutorial: [
    'Une année est cachée dans la roue. Au début, elle ne sort jamais.',
    'Un indice vous dit quoi faire dans le salon pour qu’elle ait une chance.',
    'Quand l’année sort, sa porte s’ouvre dans le musée.',
  ],
  voices: ['s1-in', 's1-win', 'unlock-1'],
  stage: { surface: 'table', safeArea: { top: 0.18, right: 0.06, bottom: 0.16, left: 0.06 } },
  quiz: false,
}
