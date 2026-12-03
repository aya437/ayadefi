import type { RoomQuiz } from '../../kit'

// Final quiz of room 2. `answer` is the index of the right choice. Facile needs 3, moyen 4, difficile 5.
const quiz: RoomQuiz = {
  facile: [
    { q: 'Que devaient recopier les internautes pour prouver qu’ils étaient humains ?', choices: ['Des lettres déformées', 'Leur nom', 'Un mot de passe'], answer: 0 },
    { q: 'Avec reCAPTCHA, d’où venaient certains mots à recopier ?', choices: ['De vieux livres', 'De chansons', 'De publicités'], answer: 0 },
    { q: 'Qui a eu l’idée de reCAPTCHA ?', choices: ['L’équipe de Luis von Ahn', 'Un éditeur de journaux', 'Un inspecteur de police'], answer: 0 },
  ],
  moyen: [
    { q: 'En quelle année reCAPTCHA commence-t-il à faire lire des mots de vieux livres ?', choices: ['2007', '1997', '2017', '2022'], answer: 0 },
    { q: 'Dans quelle université est né reCAPTCHA ?', choices: ['Carnegie Mellon', 'Oxford', 'La Sorbonne', 'Harvard'], answer: 0 },
    { q: 'Combien de mots ont été déchiffrés pendant la première année ?', choices: ['Plus de 440 millions', 'Environ 4 000', 'Environ 1 million', 'Plus de 40 milliards'], answer: 0 },
    { q: 'Pourquoi les ordinateurs avaient-ils besoin des humains ?', choices: ['Ils n’arrivaient pas à lire ces mots abîmés', 'Ils n’avaient pas d’écran', 'Ils étaient trop lents', 'Ils ne parlaient pas anglais'], answer: 0 },
  ],
  difficile: [
    { q: 'En quelle année reCAPTCHA commence-t-il à faire lire des mots de vieux livres ?', choices: ['2007', '1997', '2017', '2012'], answer: 0 },
    { q: 'Dans quelle université est né reCAPTCHA ?', choices: ['Carnegie Mellon', 'Stanford', 'MIT', 'Princeton'], answer: 0 },
    { q: 'Combien de mots ont été déchiffrés pendant la première année ?', choices: ['Plus de 440 millions', 'Environ 44 millions', 'Environ 4 millions', 'Plus de 4 milliards'], answer: 0 },
    { q: 'Dans quelle revue l’équipe a-t-elle publié ses résultats en 2008 ?', choices: ['Science', 'Nature Physics', 'The Lancet', 'Le Monde'], answer: 0 },
    { q: 'Selon l’inspecteur, que signifie une réponse trop parfaite ?', choices: ['Un indice, jamais une preuve', 'Une preuve que c’est une IA', 'Rien du tout', 'Une preuve que c’est un humain'], answer: 0 },
  ],
}
export default quiz
