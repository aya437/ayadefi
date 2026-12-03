import type { RoomQuiz } from '../../kit'

// Final quiz of room 1. `answer` is the index of the right choice. Facile needs 3, moyen 4, difficile 5.
const quiz: RoomQuiz = {
  facile: [
    { q: 'Où Katalin Karikó et Drew Weissman ont-ils commencé à se parler ?', choices: ['Devant une photocopieuse', 'Dans un avion', 'À la remise d’un prix'], answer: 0 },
    { q: 'Dans ce cabinet, que misez-vous ?', choices: ['Des éclats de mémoire', 'De l’argent', 'Des points de vie'], answer: 0 },
    { q: 'Que coûte une fausse certitude ?', choices: ['Beaucoup d’éclats', 'Rien du tout', 'Une carte en plus'], answer: 0 },
  ],
  moyen: [
    { q: 'Où Katalin Karikó et Drew Weissman ont-ils commencé à se parler ?', choices: ['Devant une photocopieuse', 'Dans un avion', 'À la remise d’un prix', 'Dans un laboratoire de Stockholm'], answer: 0 },
    { q: 'En quelle année Karikó et Weissman ont-ils reçu le prix Nobel ?', choices: ['2023', '2020', '2015', '2008'], answer: 0 },
    { q: 'Sur quelle molécule travaillait Katalin Karikó ?', choices: ['L’ARN messager', 'L’hémoglobine', 'La pénicilline', 'L’insuline'], answer: 0 },
    { q: 'Quand faut-il miser gros ?', choices: ['Quand on a de bonnes raisons d’être sûr', 'Toujours', 'Jamais', 'Quand Lune a l’air sûre'], answer: 0 },
  ],
  difficile: [
    { q: 'Où Katalin Karikó et Drew Weissman ont-ils commencé à se parler ?', choices: ['Devant une photocopieuse', 'Dans un avion', 'À la remise d’un prix', 'Dans un laboratoire de Stockholm'], answer: 0 },
    { q: 'En quelle année Karikó a-t-elle été rétrogradée par son université ?', choices: ['1995', '2005', '1985', '2013'], answer: 0 },
    { q: 'En quelle année Karikó et Weissman ont-ils reçu le prix Nobel ?', choices: ['2023', '2020', '2021', '2019'], answer: 0 },
    { q: 'Quel prix Nobel ont-ils reçu ?', choices: ['Physiologie ou médecine', 'Chimie', 'Physique', 'Paix'], answer: 0 },
    { q: 'Que mesure le tableau final du cabinet ?', choices: ['L’écart entre votre certitude et vos bonnes réponses', 'Votre vitesse', 'Votre chance', 'Le nombre de cartes vues'], answer: 0 },
  ],
}
export default quiz
