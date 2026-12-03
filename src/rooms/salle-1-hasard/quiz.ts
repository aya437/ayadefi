import type { RoomQuiz } from '../../kit'

// Optional final quiz (off by default: set `quiz: true` in room.config.ts). `answer` is the index of the right choice.
// Facile needs 3 questions, moyen 4, difficile 5. Facts from the wing's memory rooms (src/content/rooms.ts, sourced).
const quiz: RoomQuiz = {
  facile: [
    { q: 'À quoi devait servir WhatsApp au départ ?', choices: ['Afficher un statut à côté de son nom', 'Envoyer de l’argent', 'Partager des photos'], answer: 0 },
    { q: 'Pour quoi étaient fabriquées les deux cartes qui ont entraîné AlexNet ?', choices: ['Les jeux vidéo', 'Les banques', 'Les satellites'], answer: 0 },
    { q: 'Que faisait Hanny van Arkel quand elle a trouvé la tache verte ?', choices: ['Elle classait des galaxies sur Galaxy Zoo', 'Elle réparait un télescope', 'Elle écrivait un article'], answer: 0 },
  ],
  moyen: [
    { q: 'À quoi devait servir WhatsApp au départ ?', choices: ['Afficher un statut à côté de son nom', 'Envoyer de l’argent', 'Partager des photos'], answer: 0 },
    { q: 'Pour quoi étaient fabriquées les deux cartes qui ont entraîné AlexNet ?', choices: ['Les jeux vidéo', 'Les banques', 'Les satellites', 'Les avions'], answer: 0 },
    { q: 'De quelle application est née Instagram ?', choices: ['Burbn', 'Twitter', 'Foldit', 'Galaxy Zoo'], answer: 0 },
    { q: 'Que faisait Hanny van Arkel quand elle a trouvé la tache verte ?', choices: ['Elle classait des galaxies sur Galaxy Zoo', 'Elle réparait un télescope', 'Elle écrivait un article', 'Elle traduisait un livre'], answer: 0 },
  ],
  difficile: [
    { q: 'À quoi devait servir WhatsApp au départ ?', choices: ['Afficher un statut à côté de son nom', 'Envoyer de l’argent', 'Partager des photos', 'Jouer à la roulette'], answer: 0 },
    { q: 'Pour quoi étaient fabriquées les deux cartes qui ont entraîné AlexNet ?', choices: ['Les jeux vidéo', 'Les banques', 'Les satellites', 'Les avions'], answer: 0 },
    { q: 'De quelle application est née Instagram ?', choices: ['Burbn', 'Twitter', 'Foldit', 'Galaxy Zoo'], answer: 0 },
    { q: 'En combien de temps les joueurs de Foldit ont-ils trouvé leur modèle ?', choices: ['Moins de trois semaines', 'Dix ans', 'Un jour', 'Deux ans'], answer: 0 },
    { q: 'En quelle année Instagram est-elle sortie ?', choices: ['2010', '2007', '2012', '2015'], answer: 0 },
  ],
}
export default quiz
