// All texts and data of the nine rooms. Components read from here; never hard-code a title or a date.
import type { Branch, MemoryId, RoomId, TrialId } from '../core/progress'

export interface Source {
  title: string
  url: string
}

export interface RoomContent {
  id: RoomId
  branch: Branch
  kind: 'trial' | 'passe' | 'futur'
  /** short path segment: /salle/1, /passe/1, /futur/1 */
  path: string
  title: string
  subtitle: string
  year: string
  /** « Réel » for the past, « Imaginé » for the future, none for trials */
  label: 'Réel' | 'Imaginé' | null
  /** the object that travels through the branch, transformed in each room */
  object: string
  /** what the refus scene shows: a true clue to the room */
  fragment: string
  /** voice line played (broken) during the refus scene */
  refusLine: string
  /** the human structure of every memory (empty for trials, they describe the trial instead) */
  story: { problem: string; person: string; failure: string; breakthrough: string }
  /** recorded lines played in order inside the room */
  lines: string[]
  /** line played when the memory is collected */
  endLine?: string
  sources: Source[]
  verified: boolean
  /** search keywords (accents are ignored by the search) */
  keywords: string
}

const SRC = {
  nobel2023: { title: 'Prix Nobel de physiologie ou médecine 2023 (nobelprize.org)', url: 'https://www.nobelprize.org/prizes/medicine/2023/press-release/' },
  karikoNobel: { title: 'Katalin Karikó, portrait (nobelprize.org)', url: 'https://www.nobelprize.org/stories/women-who-changed-science/katalin-kariko/' },
  karikoAchieve: { title: 'Katalin Karikó, Academy of Achievement', url: 'https://achievement.org/achiever/katalin-kariko/' },
  recaptchaScience: { title: 'von Ahn et al., « reCAPTCHA », Science 321, 2008', url: 'https://www.science.org/doi/10.1126/science.1160379' },
  recaptchaCmu: { title: 'Carnegie Mellon University, communiqué de 2008', url: 'https://www.sciencedaily.com/releases/2008/08/080814154329.htm' },
  chatgptOpenai: { title: 'OpenAI, « Introducing ChatGPT », 30 novembre 2022', url: 'https://openai.com/index/chatgpt/' },
  chatgptHistory: { title: 'History.com, 30 novembre 2022', url: 'https://www.history.com/this-day-in-history/november-30/chatgpt-released-openai' },
}

export const rooms: Record<RoomId, RoomContent> = {
  'salle-1': {
    id: 'salle-1', branch: 1, kind: 'trial', path: '/salle/1',
    title: 'Le Cabinet du Hasard', subtitle: 'On ne joue pas d’argent. On joue ce qu’on croit savoir.', year: '',
    label: null, object: 'un jeton de mémoire',
    fragment: '', refusLine: '',
    story: {
      problem: 'Certaines découvertes sont nées d’un hasard heureux. Mais savez-vous reconnaître le vrai du bluff ?',
      person: 'Lune tient la table. Elle raconte, vous misez.',
      failure: 'Une fausse certitude coûte cher.',
      breakthrough: 'Apprendre à mesurer son propre doute.',
    },
    lines: ['s1-1', 's1-2'], endLine: 's1-5',
    sources: [], verified: true, keywords: 'hasard casino cartes bluff jetons cgi chance',
  },
  'salle-2': {
    id: 'salle-2', branch: 2, kind: 'trial', path: '/salle/2',
    title: 'Le Bureau des Soupçons', subtitle: 'L’inspecteur Quartier pense que vous êtes une machine.', year: '',
    label: null, object: 'un mot tordu',
    fragment: '', refusLine: '',
    story: {
      problem: 'On signale une intelligence artificielle dans le musée.',
      person: 'L’inspecteur Quartier, une lampe, deux chaises.',
      failure: 'Les machines répondent trop bien.',
      breakthrough: 'Prouver qu’on est humain, avec ses imperfections.',
    },
    lines: ['s2-1', 's2-2'], endLine: 's2-end',
    sources: [], verified: true, keywords: 'inspecteur detective soupcon ia humain chatbot preuve',
  },
  'salle-3': {
    id: 'salle-3', branch: 3, kind: 'trial', path: '/salle/3',
    title: 'L’Atelier du Veilleur', subtitle: 'Peut-on faire confiance à ce chiffre ?', year: '',
    label: null, object: 'le Veilleur, un croissant de verre',
    fragment: 'Un établi. Un croissant de verre posé sur un socle. Une aiguille qui monte.',
    refusLine: 's3-closed',
    story: {
      problem: 'Le Veilleur affiche un indice d’oubli. Mais l’un de ses chiffres est faux.',
      person: 'Vous, conservateur pour une nuit.',
      failure: 'Une donnée manquante, une incohérente, une en double.',
      breakthrough: 'Corriger, ou garder le doute, et dire pourquoi.',
    },
    lines: ['s3-1', 's3-2', 's3-3'], endLine: 's3-4',
    sources: [], verified: true, keywords: 'atelier veilleur donnees indice oubli data detective mesure',
  },
  'passe-1': {
    id: 'passe-1', branch: 1, kind: 'passe', path: '/passe/1',
    title: 'La photocopieuse', subtitle: 'Katalin Karikó et Drew Weissman', year: '2020',
    label: 'Réel', object: 'une feuille photocopiée',
    fragment: 'Un couloir étroit. Une machine qui fait des copies. Une silhouette de femme.',
    refusLine: 'no-p1',
    story: {
      problem: 'Dans les années 1990, Katalin Karikó pense que l’ARN messager peut apprendre au corps à se soigner. Presque personne ne la suit.',
      person: 'Katalin Karikó, biochimiste, et Drew Weissman, immunologiste, à l’université de Pennsylvanie.',
      failure: 'Ses demandes de financement sont refusées. En 1995, elle est rétrogradée. Elle continue.',
      breakthrough: 'Une discussion devant une photocopieuse lance leur collaboration. En 2020, leurs travaux permettent les vaccins à ARN messager contre le Covid. Prix Nobel en 2023.',
    },
    lines: ['p1-1', 'p1-2', 'p1-3', 'p1-4'], endLine: 'p1-end',
    sources: [SRC.nobel2023, SRC.karikoNobel, SRC.karikoAchieve], verified: true,
    keywords: 'kariko weissman arn messager vaccin covid nobel photocopieuse sante 2020',
  },
  'futur-1': {
    id: 'futur-1', branch: 1, kind: 'futur', path: '/futur/1',
    title: 'Le bol de verre', subtitle: 'Inès, 2038', year: '2038',
    label: 'Imaginé', object: 'un nom tiré au sort',
    fragment: 'Un grand bol de verre plein de papiers pliés. Une main qui hésite.',
    refusLine: 'no-f1',
    story: {
      problem: 'En 2038, on sait fabriquer un vaccin pour chaque cancer. Mais pas assez pour tout le monde.',
      person: 'Inès, 30 ans. Son nom sort du bol. Pas celui de sa sœur.',
      failure: 'Pendant des mois, le hasard décide qui sera soigné.',
      breakthrough: 'Des milliers de gens refusent le tirage. La production suit. Il y en a pour tout le monde.',
    },
    lines: ['f1-1', 'f1-2', 'f1-3'],
    sources: [], verified: true, keywords: 'ines 2038 vaccin cancer tirage au sort futur hasard',
  },
  'passe-2': {
    id: 'passe-2', branch: 2, kind: 'passe', path: '/passe/2',
    title: 'Les mots tordus', subtitle: 'reCAPTCHA', year: '2007',
    label: 'Réel', object: 'un mot déformé',
    fragment: 'Des lettres tordues qui flottent. Des millions de mains sur des claviers.',
    refusLine: 'no-p2',
    story: {
      problem: 'Années 2000 : pour prouver qu’on est humain sur Internet, il faut recopier des lettres déformées. Dix secondes, des millions de fois par jour.',
      person: 'Luis von Ahn, chercheur à l’université Carnegie Mellon, l’un des inventeurs de ces tests.',
      failure: 'Il fait le calcul : tout ce temps humain est perdu.',
      breakthrough: 'En 2007, son équipe remplace les lettres par des mots de vieux livres que les ordinateurs n’arrivent pas à lire. La première année, plus de 440 millions de mots sont déchiffrés.',
    },
    lines: ['p2-1', 'p2-2', 'p2-3', 'p2-4'], endLine: 'p2-end',
    sources: [SRC.recaptchaScience, SRC.recaptchaCmu], verified: true,
    keywords: 'recaptcha captcha von ahn livres mots carnegie mellon 2007 preuve humain',
  },
  'futur-2': {
    id: 'futur-2', branch: 2, kind: 'futur', path: '/futur/2',
    title: 'Dix secondes par jour', subtitle: 'Yanis, 2039', year: '2039',
    label: 'Imaginé', object: 'un mot sauvé',
    fragment: 'Une vieille dame qui parle. Un mot que personne d’autre ne connaît.',
    refusLine: 'no-f2',
    story: {
      problem: 'En 2039, des centaines de langues n’ont plus qu’une poignée de locuteurs.',
      person: 'Yanis, 20 ans. Sa grand-mère était la dernière à parler sa langue.',
      failure: 'Elle disait qu’elle partirait avec.',
      breakthrough: 'Des millions de gens donnent dix secondes par jour pour écouter, répéter, corriger. La langue revit.',
    },
    lines: ['f2-1', 'f2-2', 'f2-3'],
    sources: [], verified: true, keywords: 'yanis 2039 langues mourantes dix secondes futur preuve',
  },
  'passe-3': {
    id: 'passe-3', branch: 3, kind: 'passe', path: '/passe/3',
    title: 'Quelqu’un a répondu', subtitle: 'ChatGPT ouvre au public', year: '2022',
    label: 'Réel', object: 'un écran qui répond',
    fragment: 'Un écran vide. Un curseur qui clignote. Quelqu’un écrit « bonjour ».',
    refusLine: 'no-p3',
    story: {
      problem: 'Le 30 novembre 2022, une entreprise met en ligne un outil de discussion, présenté comme un simple essai.',
      person: 'Des millions d’inconnus, qui lui écrivent pour la première fois.',
      failure: 'Il aide et il étonne, mais parfois il se trompe avec la même assurance.',
      breakthrough: 'En cinq jours, plus d’un million de personnes l’essaient. Pour la première fois, une machine a une réponse à tout.',
    },
    lines: ['p3-1', 'p3-2', 'p3-3', 'p3-4'], endLine: 'p3-end',
    sources: [SRC.chatgptOpenai, SRC.chatgptHistory], verified: true,
    keywords: 'chatgpt ia 2022 30 novembre openai ecran reponse',
  },
  'futur-3': {
    id: 'futur-3', branch: 3, kind: 'futur', path: '/futur/3',
    title: 'Le monde silencieux', subtitle: 'L’enfant, 2046', year: '2046',
    label: 'Imaginé', object: 'le socle vide',
    fragment: 'Rien. Une porte ouverte sur du noir.',
    refusLine: 'no-f3',
    story: {
      problem: 'En 2046, tout fonctionne. Les lumières, les trains, les repas.',
      person: 'Un enfant, qui trouve ce monde normal.',
      failure: 'Plus personne ne pose de question. Une machine a toujours la réponse.',
      breakthrough: 'À vous de le changer.',
    },
    lines: ['f3-1', 'f3-2', 'f3-3'],
    sources: [], verified: true, keywords: '2046 monde silencieux enfant futur grand oubli',
  },
}

export const roomByPath = (path: string): RoomContent | undefined =>
  Object.values(rooms).find((r) => r.path === path)

export const trialRooms = (): RoomContent[] => (['salle-1', 'salle-2', 'salle-3'] as TrialId[]).map((id) => rooms[id])
export const memoryRooms = (): RoomContent[] =>
  (['passe-1', 'futur-1', 'passe-2', 'futur-2', 'passe-3', 'futur-3'] as MemoryId[]).map((id) => rooms[id])

/** Small cases of the grand hall: other successes of humanity. */
export interface HallCase {
  id: string
  title: string
  year: string
  text: string
  source: Source
  verified: boolean
}

export const hallCases: HallCase[] = [
  {
    id: 'trou-noir', title: 'La première image d’un trou noir', year: '2019',
    text: 'Huit radiotélescopes reliés sur toute la planète forment un télescope virtuel grand comme la Terre. Ils photographient l’ombre du trou noir de la galaxie M87.',
    source: { title: 'Event Horizon Telescope, 10 avril 2019', url: 'https://eventhorizontelescope.org/press-release-april-10-2019-astronomers-capture-first-image-black-hole' },
    verified: false,
  },
  {
    id: 'ocean-cleanup', title: 'The Ocean Cleanup', year: '2013',
    text: 'À 18 ans, Boyan Slat fonde une organisation pour retirer le plastique des océans.',
    source: { title: 'The Ocean Cleanup, histoire', url: 'https://theoceancleanup.com/milestones/' },
    verified: false,
  },
  {
    id: 'crispr', title: 'Les ciseaux génétiques', year: '2012',
    text: 'Emmanuelle Charpentier et Jennifer Doudna montrent comment couper l’ADN avec précision. Prix Nobel de chimie en 2020.',
    source: { title: 'Prix Nobel de chimie 2020 (nobelprize.org)', url: 'https://www.nobelprize.org/prizes/chemistry/2020/press-release/' },
    verified: false,
  },
]
