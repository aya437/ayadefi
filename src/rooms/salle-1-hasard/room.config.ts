import type { RoomConfig } from '../../kit'

// Team 1 (CGI). Change freely: this file belongs to your room.
export const config: RoomConfig = {
  roomId: 'salle-1',
  accent: 'coral',
  spawn: { position: [0, 2.2, -5.2], target: [0, 1.2, 0] },
  levels: {
    facile: { cards: 4, startShards: 10, maxBet: 3, hintEarly: true },
    moyen: { cards: 5, startShards: 10, maxBet: 3, hintEarly: false },
    difficile: { cards: 5, startShards: 8, maxBet: 3, hintEarly: false },
  },
  tutorial: [
    'Lune raconte une découverte du musée. Elle est vraie, ou c’est un bluff.',
    'Misez de 1 à 3 éclats selon votre certitude.',
    'Juste et sûr de vous : vous gagnez gros. Faux et sûr de vous : vous perdez gros.',
  ],
  voices: ['s1-1', 's1-2', 's1-3', 's1-4', 's1-5', 'quiz-1', 'quiz-2', 'unlock-1'],
}
