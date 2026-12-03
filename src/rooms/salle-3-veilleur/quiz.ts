import type { RoomQuiz } from '../../kit'

// Final quiz of room 3. `answer` is the index of the right choice. Facile needs 3, moyen 4, difficile 5.
const quiz: RoomQuiz = {
  facile: [
    { q: 'Quand ChatGPT a-t-il été ouvert au public ?', choices: ['Le 30 novembre 2022', 'Le 1er janvier 2000', 'Le 4 décembre 2046'], answer: 0 },
    { q: 'Que mesure le Veilleur, entre autres ?', choices: ['La lumière et l’humidité', 'Le bruit des visiteurs', 'Le prix des œuvres'], answer: 0 },
    { q: 'Face à une donnée douteuse, quelle réponse peut être juste ?', choices: ['Garder le doute, avec une raison', 'Toujours la supprimer', 'Ne jamais rien dire'], answer: 0 },
  ],
  moyen: [
    { q: 'Quand ChatGPT a-t-il été ouvert au public ?', choices: ['Le 30 novembre 2022', 'Le 30 novembre 2020', 'Le 1er avril 2023', 'Le 15 juin 2021'], answer: 0 },
    { q: 'En combien de jours a-t-il dépassé un million d’utilisateurs ?', choices: ['Cinq jours', 'Un an', 'Deux mois', 'Une heure'], answer: 0 },
    { q: 'Une visite comptée deux fois fait…', choices: ['Baisser l’indice d’oubli à tort', 'Monter l’indice d’oubli', 'Disparaître une œuvre', 'Rien du tout'], answer: 0 },
    { q: 'Un relevé manquant compté comme 0 lux…', choices: ['Fausse la moyenne de lumière', 'Ne change rien', 'Supprime une visite', 'Arrête le Veilleur'], answer: 0 },
  ],
  difficile: [
    { q: 'Quand ChatGPT a-t-il été ouvert au public ?', choices: ['Le 30 novembre 2022', 'Le 30 novembre 2021', 'Le 30 octobre 2022', 'Le 1er décembre 2022'], answer: 0 },
    { q: 'En combien de jours a-t-il dépassé un million d’utilisateurs ?', choices: ['Cinq jours', 'Quinze jours', 'Deux mois', 'Un jour'], answer: 0 },
    { q: 'Quel défaut avait-il, selon l’audioguide ?', choices: ['Il se trompait parfois avec la même assurance', 'Il refusait de répondre', 'Il ne parlait qu’anglais', 'Il effaçait les questions'], answer: 0 },
    { q: 'Une humidité de 3 % entourée de relevés à 55 % est…', choices: ['Incohérente', 'Manquante', 'En double', 'Normale'], answer: 0 },
    { q: 'Le Veilleur est…', choices: ['Une simulation inventée pour ce musée', 'Un vrai capteur vendu en magasin', 'Une œuvre de 1907', 'Un logiciel de 2046'], answer: 0 },
  ],
}
export default quiz
