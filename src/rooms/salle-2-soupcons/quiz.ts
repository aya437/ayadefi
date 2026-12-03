import type { RoomQuiz } from '../../kit'

// Optional final quiz (off by default: set `quiz: true` in room.config.ts). `answer` is the index of the right choice.
// Facile needs 3 questions, moyen 4, difficile 5. Facts from the wing's memory rooms (src/content/rooms.ts, sourced).
const quiz: RoomQuiz = {
  facile: [
    { q: 'Où Katalin Karikó et Drew Weissman ont-ils commencé à se parler ?', choices: ['Devant une photocopieuse', 'Dans un avion', 'À la remise d’un prix'], answer: 0 },
    { q: 'Qu’a publié l’équipe de Zhang Yongzhen le 11 janvier 2020 ?', choices: ['Le génome du nouveau coronavirus', 'Un vaccin', 'Une loi sur les masques'], answer: 0 },
    { q: 'Combien consomme un cerveau humain, à peu près ?', choices: ['Environ 20 watts', 'Environ 20 000 watts', 'Environ 2 watts'], answer: 0 },
  ],
  moyen: [
    { q: 'Où Katalin Karikó et Drew Weissman ont-ils commencé à se parler ?', choices: ['Devant une photocopieuse', 'Dans un avion', 'À la remise d’un prix', 'Dans un laboratoire de Stockholm'], answer: 0 },
    { q: 'Qu’a publié l’équipe de Zhang Yongzhen le 11 janvier 2020 ?', choices: ['Le génome du nouveau coronavirus', 'Un vaccin', 'Une loi sur les masques', 'Une photo du virus'], answer: 0 },
    { q: 'Combien consomme un cerveau humain, à peu près ?', choices: ['Environ 20 watts', 'Environ 20 000 watts', 'Environ 2 watts', 'Environ 200 watts'], answer: 0 },
    { q: 'Quelle base d’images Fei-Fei Li a-t-elle publiée en 2009 ?', choices: ['ImageNet', 'Galaxy Zoo', 'Wikipédia', 'Foldit'], answer: 0 },
  ],
  difficile: [
    { q: 'Où Katalin Karikó et Drew Weissman ont-ils commencé à se parler ?', choices: ['Devant une photocopieuse', 'Dans un avion', 'À la remise d’un prix', 'Dans un laboratoire de Stockholm'], answer: 0 },
    { q: 'En quelle année Karikó et Weissman ont-ils reçu le prix Nobel ?', choices: ['2023', '2020', '2021', '2019'], answer: 0 },
    { q: 'Qu’a publié l’équipe de Zhang Yongzhen le 11 janvier 2020 ?', choices: ['Le génome du nouveau coronavirus', 'Un vaccin', 'Une loi sur les masques', 'Une photo du virus'], answer: 0 },
    { q: 'Où Uğur Şahin et Özlem Türeci ont-ils fondé BioNTech ?', choices: ['À Mayence, en 2008', 'À Paris, en 2015', 'À Boston, en 2020', 'À Londres, en 2001'], answer: 0 },
    { q: 'Combien de personnes ont annoté ImageNet entre 2007 et 2010 ?', choices: ['Environ 49 000', 'Une dizaine', 'Environ 500', 'Un million'], answer: 0 },
  ],
}
export default quiz
