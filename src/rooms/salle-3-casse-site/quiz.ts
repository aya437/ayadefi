import type { RoomQuiz } from '../../kit'

// Optional final quiz (off by default: set `quiz: true` in room.config.ts). `answer` is the index of the right choice.
// Facile needs 3 questions, moyen 4, difficile 5. Facts from the wing's memory rooms (src/content/rooms.ts, sourced).
const quiz: RoomQuiz = {
  facile: [
    { q: 'Quel objectif l’accord de Paris donne-t-il, si possible ?', choices: ['1,5 °C de réchauffement au plus', 'Aucun réchauffement', '4 °C de réchauffement au plus'], answer: 0 },
    { q: 'De quel pays Tony de Brum était-il ministre ?', choices: ['Les îles Marshall', 'La Norvège', 'Le pays de Galles'], answer: 0 },
    { q: 'Qu’est-ce qui est conservé au Svalbard depuis 2008 ?', choices: ['Des graines venues de plus de cent pays', 'Des lettres', 'Des disques durs'], answer: 0 },
  ],
  moyen: [
    { q: 'Quel objectif l’accord de Paris donne-t-il, si possible ?', choices: ['1,5 °C de réchauffement au plus', 'Aucun réchauffement', '4 °C de réchauffement au plus', '3 °C de réchauffement au plus'], answer: 0 },
    { q: 'De quel pays Tony de Brum était-il ministre ?', choices: ['Les îles Marshall', 'La Norvège', 'Le pays de Galles', 'La France'], answer: 0 },
    { q: 'Quel âge avait Selina Leem quand elle a parlé à la fin de la COP21 ?', choices: ['18 ans', '40 ans', '12 ans', '65 ans'], answer: 0 },
    { q: 'Qu’est-ce qui est conservé au Svalbard depuis 2008 ?', choices: ['Des graines venues de plus de cent pays', 'Des lettres', 'Des disques durs', 'Des œuvres d’art'], answer: 0 },
  ],
  difficile: [
    { q: 'Quel objectif l’accord de Paris donne-t-il, si possible ?', choices: ['1,5 °C de réchauffement au plus', 'Aucun réchauffement', '4 °C de réchauffement au plus', '3 °C de réchauffement au plus'], answer: 0 },
    { q: 'De quel pays Tony de Brum était-il ministre ?', choices: ['Les îles Marshall', 'La Norvège', 'Le pays de Galles', 'La France'], answer: 0 },
    { q: 'Quel âge avait Selina Leem quand elle a parlé à la fin de la COP21 ?', choices: ['18 ans', '40 ans', '12 ans', '65 ans'], answer: 0 },
    { q: 'Qui défend les générations futures au pays de Galles depuis 2016 ?', choices: ['Une commissaire, Sophie Howe la première', 'Le roi', 'Une IA', 'Personne'], answer: 0 },
    { q: 'Qu’est-ce qui est conservé au Svalbard depuis 2008 ?', choices: ['Des graines venues de plus de cent pays', 'Des lettres', 'Des disques durs', 'Des œuvres d’art'], answer: 0 },
  ],
}
export default quiz
