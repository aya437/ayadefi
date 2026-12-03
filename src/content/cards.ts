// Room 1 deck. The server decides what is true from this file, never the AI.
// Each truth comes from a verified source of the museum (see rooms.ts and docs/TODO-FACTS.md).
export interface Card {
  id: string
  title: string
  year: string
  /** the verified story, told as is when the card is true */
  truth: string
  /** scripted bluffs: one detail changed. Used offline, and as examples for the AI. */
  bluffs: string[]
  /** shown after the bet */
  explain: string
  room: 'passe-1' | 'passe-2' | 'passe-3' | 'hall'
}

export const cards: Card[] = [
  {
    id: 'photocopieuse', title: 'La photocopieuse', year: '1997', room: 'passe-1',
    truth: 'Katalin Karikó et Drew Weissman ont commencé à travailler ensemble après une discussion devant une photocopieuse de leur université.',
    bluffs: [
      'Katalin Karikó et Drew Weissman se sont rencontrés à un congrès à Stockholm, où ils partageaient la même table.',
      'Katalin Karikó et Drew Weissman se sont rencontrés dans une file d’attente pour un vaccin contre la grippe.',
    ],
    explain: 'Vrai : leur collaboration est née d’une discussion devant une photocopieuse, à l’université de Pennsylvanie.',
  },
  {
    id: 'retrogradee', title: 'La chercheuse rétrogradée', year: '1995', room: 'passe-1',
    truth: 'En 1995, faute de financements, Katalin Karikó a été rétrogradée par son université. Elle a continué ses recherches sur l’ARN messager.',
    bluffs: [
      'En 1995, Katalin Karikó a reçu la plus grosse bourse de son université pour ses recherches sur l’ARN messager.',
    ],
    explain: 'Vrai : rétrogradée en 1995, elle a continué. Elle a reçu le prix Nobel en 2023.',
  },
  {
    id: 'nobel-arn', title: 'Le Nobel de l’ARN', year: '2023', room: 'passe-1',
    truth: 'En 2023, Katalin Karikó et Drew Weissman ont reçu le prix Nobel de physiologie ou médecine pour leurs travaux sur l’ARN messager.',
    bluffs: [
      'En 2023, Katalin Karikó et Drew Weissman ont reçu le prix Nobel de chimie pour l’invention de la photocopie couleur.',
      'En 2021, Katalin Karikó a reçu seule le prix Nobel de physique pour ses travaux sur l’ARN messager.',
    ],
    explain: 'Vrai : prix Nobel de physiologie ou médecine 2023, partagé entre Karikó et Weissman.',
  },
  {
    id: 'recaptcha-mots', title: 'Les mots tordus', year: '2008', room: 'passe-2',
    truth: 'Pendant sa première année, reCAPTCHA a fait déchiffrer plus de 440 millions de mots de vieux textes par des internautes.',
    bluffs: [
      'Pendant sa première année, reCAPTCHA a fait déchiffrer environ 4 000 mots, surtout des recettes de cuisine.',
      'Pendant sa première année, reCAPTCHA a fait traduire plus de 440 millions de mots du latin vers l’anglais.',
    ],
    explain: 'Vrai : plus de 440 millions de mots en un an, selon l’article publié dans Science en 2008.',
  },
  {
    id: 'recaptcha-origine', title: 'Une idée de Pittsburgh', year: '2007', room: 'passe-2',
    truth: 'reCAPTCHA a été créé à l’université Carnegie Mellon par l’équipe de Luis von Ahn.',
    bluffs: [
      'reCAPTCHA a été inventé par une bibliothécaire de Lyon qui voulait numériser ses archives.',
    ],
    explain: 'Vrai : il vient de l’équipe de Luis von Ahn, à Carnegie Mellon, à Pittsburgh.',
  },
  {
    id: 'chatgpt-million', title: 'Un million en cinq jours', year: '2022', room: 'passe-3',
    truth: 'Mis en ligne le 30 novembre 2022, ChatGPT a dépassé le million d’utilisateurs en cinq jours.',
    bluffs: [
      'Mis en ligne le 30 novembre 2022, ChatGPT a mis deux ans à atteindre son premier million d’utilisateurs.',
      'Mis en ligne le 1er avril 2020, ChatGPT a d’abord été pris pour un poisson d’avril.',
    ],
    explain: 'Vrai : 30 novembre 2022, plus d’un million de personnes en cinq jours.',
  },
  {
    id: 'trou-noir', title: 'L’ombre d’un trou noir', year: '2019', room: 'hall',
    truth: 'En 2019, des radiotélescopes reliés à travers la planète ont produit la première image d’un trou noir.',
    bluffs: [
      'En 2019, un seul télescope spatial a photographié un trou noir en passant à côté.',
    ],
    explain: 'Vrai : le réseau Event Horizon Telescope a publié cette image le 10 avril 2019.',
  },
  {
    id: 'crispr', title: 'Les ciseaux génétiques', year: '2020', room: 'hall',
    truth: 'Emmanuelle Charpentier et Jennifer Doudna ont reçu le prix Nobel de chimie 2020 pour un outil qui coupe l’ADN avec précision.',
    bluffs: [
      'Emmanuelle Charpentier et Jennifer Doudna ont reçu le prix Nobel de la paix 2020 pour un traité sur l’ADN.',
    ],
    explain: 'Vrai : Nobel de chimie 2020, pour la méthode CRISPR-Cas9.',
  },
]
