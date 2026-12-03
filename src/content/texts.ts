// Every short interface text the visitor reads, in one place (src/content/writing.test.ts checks them).
// Buttons: 3 words at most. Notices: 10 words at most.

export const OPENING = 'Vous l’avez visité. Vous êtes en train de l’oublier.'

export const TICKETS = {
  facile: { title: 'Une nuit douce', text: 'Je reste près de vous.' },
  moyen: { title: 'Une vraie nuit', text: 'Je réponds si vous appelez.' },
  difficile: { title: 'Une nuit blanche', text: 'Je vous laisse seul.' },
} as const

export const UI = {
  warnTitle: 'Avant d’entrer',
  warnText: 'Ce musée oublie. L’image tremble, des lettres tombent. Aucun flash.',
  enter: 'Entrer',
  plain: 'Version texte',
  ticketsTitle: 'Trois tickets',
  ticketsNote: 'On change de ticket quand on veut.',
  pass: 'Laissez-passer',
  passNote: 'Toutes les portes ouvertes, sans épreuve.',
  backToHall: 'Retour au hall',
  restoration: 'Salle en restauration. Le gardien cherche la clé.',
  roomLoading: 'Le gardien ouvre la porte.',
  loading: 'Le musée se souvient…',
  emptyRoom: 'Les murs sont gris. L’ampoule tire vers la dernière porte.',
  emptyRoomTitle: 'Une salle vide',
  greyTitle: 'Bonsoir',
  greyText: 'Bonsoir. C’est votre première visite ?',
  greyNote: 'Le ticket est vierge. Une lumière, dans votre poche.',
  followLamp: 'Suivre l’ampoule',
  lookAround: 'Regarder autour',
  lampPocket: 'Une ampoule, dans votre poche',
  lampCalling: 'L’ampoule tire vers la dernière porte',
  search: 'Chercher un souvenir',
  searchNone: 'Rien de ce nom.',
  notebookEmpty: 'Rien encore.',
  refusLost: 'Souvenir perdu.',
  howTo: 'Comment jouer',
  next: 'Suivant',
  ok: 'Compris',
  replay: 'Réécouter Selma',
  playing: 'Selma parle…',
  skip: 'Passer',
  restart: 'Recommencer',
  restartConfirm: 'Tout recommencer ? La progression sera effacée.',
  notFoundTitle: 'Rien ne va plus.',
  notFoundButton: 'Retour au hall',
  placeLamp: 'Poser l’ampoule',
  say: 'Dire',
  sendLetter: 'Glisser la lettre',
  wrongAnswer: 'Ce n’est pas ça.',
} as const
