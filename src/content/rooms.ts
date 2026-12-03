// All texts and data of the nine rooms (docs/DIRECTION.md §2 and §6). Components read from here.
// Real facts (« Archives ») are checked against the linked primary sources; anything unsure is in
// docs/TODO-FACTS.md and stays off the walls. Fiction (« Souvenir de 2046 ») is labelled as such.
import type { Branch, MemoryId, RoomId, TrialId } from '../core/progress'

export interface Source {
  title: string
  url: string
}

/** A museum wall label. Title max 5 words, text max 35 words (src/content/writing.test.ts). */
export interface Cartel {
  id: string
  title: string
  who: string
  year: string
  /** max 35 words: what the wall says in the 3D visit */
  text: string
  /** the longer version, for /plan only */
  more?: string
  mark: 'Archives' | 'Souvenir de 2046'
  source?: Source
}

/** Question asked in the grey museum after the Grand Oubli: free words or one of three choices. */
export interface Recall {
  question: string
  /** words that count as remembering when typed freely (accents and case ignored) */
  ideas: string[]
  choices: [string, string, string]
  answer: 0 | 1 | 2
  /** what the lamp whispers after a wrong answer: a hint, never a failure */
  hint: string
}

/** A promise the visitor can choose for the letter to 2046. */
export interface ActionCard {
  id: string
  title: string
  text: string
}

interface RoomBase {
  id: RoomId
  branch: Branch
  kind: 'trial' | 'passe' | 'futur'
  /** public address */
  path: string
  title: string
  /** one short line under the title */
  subtitle: string
  wing: string
  /** what Selma says at the door */
  oneLine: string
  /** a true clue shown when the room refuses to form */
  fragment: string
  /** recorded line played (broken) by the refusal */
  refusLine: string
  /** recorded lines played on arrival */
  lines: string[]
  /** line played when leaving the room */
  endLine?: string
  /** first and last year shown on the plan */
  year: string
  /** search keywords (accents ignored) */
  keywords: string
}

export interface TrialRoom extends RoomBase {
  kind: 'trial'
  defi: string
}

export interface MemoryRoom extends RoomBase {
  kind: 'passe' | 'futur'
  /** 2006–2026, real and sourced */
  archives: Cartel[]
  /** 2026–2046, fiction told as calm history */
  futur: Cartel[]
  people: string[]
  interaction: { title: string; text: string }
  /** a screen or sign at the end of the visit of the room, then nothing */
  endScreen?: string
  recall?: Recall
  actionCard?: ActionCard
  sources: Source[]
}

export type RoomContent = TrialRoom | MemoryRoom
export const isMemory = (r: RoomContent): r is MemoryRoom => r.kind !== 'trial'

export const WINGS: Record<Branch, string> = { 1: 'Le Hasard', 2: 'Le Doute', 3: 'Le Courage' }

const S = {
  whatsapp: { title: 'WhatsApp, « The WhatsApp Status », blog officiel', url: 'https://blog.whatsapp.com/whats-app-status' },
  whatsappPush: { title: 'Cult of Mac, l’iPhone a créé WhatsApp par accident', url: 'https://www.cultofmac.com/news/apple-accidentally-helped-create-19-billion-app' },
  alexnet: { title: 'Computer History Museum, code source d’AlexNet', url: 'https://computerhistory.org/blog/chm-releases-alexnet-source-code/' },
  alexnetPaper: { title: 'Krizhevsky, Sutskever, Hinton, NeurIPS 2012', url: 'https://papers.nips.cc/paper/4824-imagenet-classification-with-deep-convolutional-neural-networks' },
  instagram: { title: 'TechCrunch, « Distilled From Burbn, Instagram… », 2010', url: 'https://techcrunch.com/2010/09/20/instagram/' },
  hanny: { title: 'NPR, « Dutch Teacher Stumbles Upon A Space Ghost », 2008', url: 'https://www.npr.org/2008/08/09/93456780/dutch-teacher-stumbles-upon-a-space-ghost' },
  foldit: { title: 'Université de Washington, « Gamers succeed where scientists fail », 2011', url: 'https://www.washington.edu/news/2011/09/19/gamers-succeed-where-scientists-fail' },
  folditNature: { title: 'Nature Reviews Microbiology, sur Khatib et al. 2011', url: 'https://www.nature.com/articles/nrmicro2687' },
  mpesa: { title: 'Safaricom, « The M-PESA wonder: how it all begun »', url: 'https://newsroom.safaricom.co.ke/innovation/the-m-pesa-wonder-how-it-all-begun' },
  mpesaPaper: { title: 'Hughes et Lonie, Innovations (MIT Press), 2007', url: 'https://ideas.repec.org/a/tpr/inntgg/v2y2007i1-2p63-81.html' },
  kariko: { title: 'Katalin Karikó, portrait (nobelprize.org)', url: 'https://www.nobelprize.org/stories/women-who-changed-science/katalin-kariko/' },
  karikoAchieve: { title: 'Katalin Karikó, Academy of Achievement', url: 'https://achievement.org/achiever/katalin-kariko/' },
  nobel2023: { title: 'Prix Nobel de physiologie ou médecine 2023', url: 'https://www.nobelprize.org/prizes/medicine/2023/press-release/' },
  genome: { title: 'Zhang, Holmes, « A Genomic Perspective… », Cell, 2020', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7194821/' },
  genomeFull: { title: 'Wu et al., génome complet, bioRxiv, 2020', url: 'https://www.biorxiv.org/content/10.1101/2020.01.24.919183v2' },
  biontech: { title: 'BioNTech, histoire de l’entreprise', url: 'https://www.biontech.com/int/en/home/about/who-we-are/history.html' },
  imagenet: { title: 'Fei-Fei Li et Jia Deng, ImageNet, bilan 2017', url: 'https://image-net.org/static_files/files/imagenet_ilsvrc2017_v1.0.pdf' },
  imagenetPaper: { title: 'Deng et al., ImageNet, CVPR 2009', url: 'https://wordnet.cs.princeton.edu/papers/imagenet_cvpr09.pdf' },
  brain: { title: 'Kováč, « The 20 W sleep-walkers », EMBO Reports, 2010', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2816633' },
  brainQbi: { title: 'Queensland Brain Institute, faits sur le cerveau', url: 'https://qbi.uq.edu.au/node/6032' },
  hac: { title: 'High Ambition Coalition, « The de Brum legacy »', url: 'https://www.highambitioncoalition.org/the-debrum-legacy' },
  debrumLeaf: { title: 'Climate Home News, Tony de Brum, 2016', url: 'https://climatechangenews.com/?p=32439' },
  hpr: { title: 'Hawaiʻi Public Radio, 10 décembre 2015', url: 'https://www.hawaiipublicradio.org/pacific-news-minute/2015-12-10/pacific-news-minute-marshall-islands-foreign-minister-key-to-paris-climate-talks' },
  npr15: { title: 'NPR, « For The Marshall Islands, The Climate Goal Is 1.5 », 2015', url: 'https://www.npr.org/sections/parallels/2015/12/09/459053208/for-the-marshall-islands-the-climate-goal-is-1-5-to-stay-alive' },
  leem: { title: 'Climate Home, Respond 2018, Selina Leem', url: 'https://www.rtcc.org/magazine/respond2018/files/basic-html/page27.html' },
  harvard: { title: 'Harvard Law School EELP, suivi de l’accord de Paris', url: 'https://eelp.law.harvard.edu/tracker/paris-climate-agreement' },
  cat: { title: 'Brussels Times, retrait américain, 27 janvier 2026', url: 'https://www.brusselstimes.com/belgium/1934812/us-leaves-paris-climate-agreement-again-despite-being-worlds-2nd-largest-emitter/' },
  wales: { title: 'Nations unies, Sophie Howe, commissaire aux générations futures', url: 'https://sdgs.un.org/panelists/ms-sophie-howe-29846' },
  walesLaw: { title: 'Well-being of Future Generations (Wales) Act 2015', url: 'https://www.legislation.gov.uk/anaw/2015/2/part/3/enacted' },
  svalbard: { title: 'Gouvernement norvégien, ouverture du 26 février 2008', url: 'https://regjeringen.no/en/aktuelt/arctic-seed-vault-opens-doors-for-100-mi/id501721' },
  nuit: { title: 'Société informatique de France, 1024 n° 15, 2020', url: 'https://www.societe-informatique-de-france.fr/wp-content/uploads/2020/04/1024_15_2020_107.pdf' },
} satisfies Record<string, Source>

const trial = (r: Omit<TrialRoom, 'kind'>): TrialRoom => ({ kind: 'trial', ...r })

export const rooms: Record<RoomId, RoomContent> = {
  // ---------------- Wing 1, Le Hasard ----------------
  'salle-1': trial({
    id: 'salle-1', branch: 1, path: '/salle/1', wing: WINGS[1],
    title: 'Salon de la Roulette',
    subtitle: 'Une année cachée dans la roue.',
    defi: 'CGI, All in sur l’expérience utilisateur',
    oneLine: 'On gagne des années. Jamais d’argent.',
    fragment: 'Une roue enfoncée dans le sol. Une lampe verte.',
    refusLine: '', lines: ['s1-in'], endLine: 's1-win', year: '',
    keywords: 'roulette casino hasard jetons cgi annee',
  }),
  'passe-1': {
    id: 'passe-1', branch: 1, kind: 'passe', path: '/memoire/hasards-heureux', wing: WINGS[1],
    title: 'Les Hasards heureux',
    subtitle: 'La réserve. Des formes sous des draps.',
    oneLine: 'Rien de tout ça n’était prévu.',
    fragment: 'Des étagères. Quatre formes sous des draps blancs.',
    refusLine: 'no-first', lines: ['hh-in', 'hh-at'], endLine: 'hh-out', year: '2007–2044',
    keywords: 'hasard whatsapp instagram alexnet carte graphique foldit galaxy zoo hanny reserve',
    people: ['Jan Koum et Brian Acton', 'Kevin Systrom et Mike Krieger', 'Alex Krizhevsky, Ilya Sutskever, Geoffrey Hinton', 'Hanny van Arkel', 'Les joueurs de Foldit'],
    archives: [
      {
        id: 'whatsapp', title: 'Un statut, puis un message', who: 'Jan Koum et Brian Acton', year: '2009', mark: 'Archives',
        text: 'Été 2009. Deux amis affichent un statut près de votre nom : « au sport ». L’iPhone reçoit les notifications. Les gens se répondent.',
        more: 'Au départ, l’application devait seulement afficher un statut à côté de votre nom dans le carnet d’adresses : « à la salle de sport ». En juin 2009, l’iPhone reçoit les notifications. Chaque statut changé prévient les amis, et les amis se répondent. Les fondateurs suivent leurs utilisateurs : l’été même, on peut s’écrire.',
        source: S.whatsapp,
      },
      {
        id: 'instagram', title: 'L’appli que personne n’ouvrait', who: 'Kevin Systrom et Mike Krieger', year: '2010', mark: 'Archives',
        text: '2010. Dans Burbn, on ne fait qu’une chose : partager une photo. Systrom et Krieger enlèvent le reste. Le 6 octobre, ça s’appelle Instagram.',
        more: 'Burbn servait à dire où l’on était, à prévoir ses sorties, à gagner des points. Presque personne ne s’en servait, sauf pour une chose : partager une photo, vite. Ils ont tout enlevé sauf ça. L’application allégée sort le 6 octobre 2010. Elle s’appelle Instagram.',
        source: S.instagram,
      },
      {
        id: 'alexnet', title: 'Deux cartes de jeu vidéo', who: 'Alex Krizhevsky, Ilya Sutskever, Geoffrey Hinton', year: '2012', mark: 'Archives',
        text: 'Toronto, 2012. Deux cartes graphiques achetées pour jouer. Cinq jours de calcul, à la maison. AlexNet apprend à voir.',
        more: 'Deux cartes graphiques GTX 580, fabriquées pour les jeux vidéo. Dans un ordinateur à la maison, à Toronto, elles entraînent pendant cinq à six jours un réseau qui apprend à reconnaître des images. On l’appelle AlexNet. La manière dont on fait de l’IA aujourd’hui commence en grande partie là.',
        source: S.alexnet,
      },
      {
        id: 'voorwerp', title: 'La tache verte', who: 'Hanny van Arkel, institutrice', year: '2007', mark: 'Archives',
        text: 'Un soir de 2007, une institutrice classe des galaxies en ligne. Une tache verte n’entre dans aucune case. Elle porte son nom.',
        more: 'Le soir, une institutrice néerlandaise classe des galaxies sur le site Galaxy Zoo. Elle y est venue parce que Brian May, le guitariste de Queen, en parlait. Elle tombe sur une tache verte qu’elle ne sait pas classer. C’est un objet d’un type inconnu. Il porte son nom : le Voorwerp de Hanny.',
        source: S.hanny,
      },
      {
        id: 'foldit', title: 'Trois semaines de jeu', who: 'Les joueurs de Foldit', year: '2011', mark: 'Archives',
        text: '2011. Une protéine de virus résiste aux chercheurs depuis plus de dix ans. Des joueurs en ligne la résolvent en trois semaines. Ils signent l’article.',
        more: 'Pendant plus de dix ans, des chercheurs n’arrivent pas à décrire la forme d’une protéine d’un virus proche du VIH, chez le singe. On la propose comme puzzle aux joueurs de Foldit. En moins de trois semaines, ils trouvent un modèle assez juste pour que les chercheurs la décrivent enfin. Les joueurs signent l’article.',
        source: S.foldit,
      },
    ],
    futur: [
      {
        id: 'lineaire-a', title: 'Une erreur de traduction', who: 'Deux épigraphistes et un bug', year: '2044', mark: 'Souvenir de 2046',
        text: '2044. Un logiciel compare deux écritures par erreur. Deux chercheuses suivent l’erreur pendant un an. Elles lisent enfin le linéaire A.',
        more: 'Un logiciel de traduction se trompe de tablette et compare deux écritures qui n’avaient rien à voir. L’erreur fait apparaître une régularité. Deux chercheuses la suivent pendant un an. Elles lisent les premiers mots du linéaire A, l’écriture crétoise que personne ne savait lire.',
      },
    ],
    interaction: { title: 'Sous les draps', text: 'Devinez. Puis tirez le drap.' },
    recall: {
      question: 'Dans la réserve, sous un drap, il y avait deux cartes. Elles servaient à quoi, au départ ?',
      ideas: ['jeu', 'jouer', 'jeux', 'video', 'gamer', 'gaming'],
      choices: ['À jouer aux jeux vidéo', 'À payer à la caisse', 'À ouvrir une porte'],
      answer: 0,
      hint: 'Toronto, un ordinateur à la maison.',
    },
    actionCard: { id: 'science', title: 'Une heure de science', text: 'Donner une heure à un projet de science citoyenne.' },
    sources: [S.whatsapp, S.whatsappPush, S.instagram, S.alexnet, S.alexnetPaper, S.hanny, S.foldit, S.folditNature],
  },
  'futur-1': {
    id: 'futur-1', branch: 1, kind: 'futur', path: '/memoire/vie-connectee', wing: WINGS[1],
    title: 'La Vie connectée',
    subtitle: 'Une galerie très longue. Un seul ruban de lumière.',
    oneLine: 'Faites défiler. Il y a un bout.',
    fragment: 'Un ruban de lumière au plafond, de plus en plus vite.',
    refusLine: 'no-first', lines: ['vc-in', 'vc-at'], year: '2007–2040',
    keywords: 'smartphone application m-pesa uber vtc airbnb carte appel video scroll infini attention',
    people: ['Nick Hughes et Susie Lonie', 'Un chauffeur', 'Une hôte', 'Une grand-mère'],
    archives: [
      {
        id: 'mpesa', title: 'De l’argent par SMS', who: 'Nick Hughes, Susie Lonie et Safaricom', year: '2007', mark: 'Archives',
        text: 'Kenya, mars 2007. Un téléphone tout simple suffit pour envoyer de l’argent. En novembre, un million de personnes s’en servent.',
        more: 'Le 6 mars 2007, au Kenya, on peut envoyer de l’argent avec un téléphone tout simple, sans compte en banque. Un mois plus tard, près de 20 000 personnes s’en servent. En novembre, plus d’un million. Le petit kiosque du coin devient une banque.',
        source: S.mpesa,
      },
      {
        id: 'chauffeur', title: 'Le support de téléphone', who: 'Un chauffeur, quelque part', year: 'Années 2010', mark: 'Archives',
        text: 'Une application, une course, une note. Les VTC changent les villes, et ouvrent un débat qui dure : la protection de ceux qui conduisent.',
        more: 'Une application, une course, une note. Les plateformes de VTC changent la façon dont les villes se déplacent, de Lagos à Lima. Elles ouvrent aussi un débat mondial sur le travail à la tâche : qui protège celui qui conduit ? Le débat n’est pas fini.',
      },
      {
        id: 'grand-mere', title: 'Tenir la tablette droite', who: 'Une grand-mère et son petit-fils', year: '2020', mark: 'Archives',
        text: '2020, confinement. Une grand-mère apprend à tenir la tablette droite pour voir son petit-fils en entier. Pas seulement le plafond.',
        more: 'Pendant les confinements, les appels vidéo gardent ouverts l’école, le travail et les familles. Une grand-mère apprend à tenir la tablette droite pour voir son petit-fils en entier, et pas seulement son plafond.',
      },
    ],
    futur: [
      {
        id: 'etiquette', title: 'L’étiquette du temps', who: 'Une loi, puis tout le monde', year: '2034', mark: 'Souvenir de 2046',
        text: '2034. Chaque application affiche ce qu’elle vous prend : minutes, interruptions, nuits écourtées. Comme les calories sur un paquet de biscuits.',
        more: 'Chaque application doit afficher ce qu’elle vous prend, comme les calories sur un paquet de biscuits : minutes par jour, interruptions, nuits écourtées. Les applications qui prennent le moins se mettent à le dire fièrement.',
      },
      {
        id: 'fin-du-fil', title: 'La fin du fil', who: 'Une génération', year: '2040', mark: 'Souvenir de 2046',
        text: '2040. Le dernier fil infini est mis sous verre, ici. Les téléphones s’arrêtent quand on a fini.',
        more: 'Le dernier fil infini est mis sous verre, ici. Les téléphones existent toujours, et ils sont très bien. Ils s’arrêtent quand vous avez fini. Une génération a repris son temps, sans rien jeter.',
      },
    ],
    interaction: { title: 'Le dernier fil infini', text: 'Faites défiler jusqu’au bout.' },
    endScreen: 'Félicitations. Vous êtes au bout. En 2026, vous n’auriez jamais vu cet écran.',
    recall: {
      question: 'Au bout du ruban, qu’est-ce que l’écran vous a dit ?',
      ideas: ['bout', 'fin', 'felicitations', 'termine', 'jamais vu'],
      choices: ['Que vous étiez au bout', 'Qu’il fallait recommencer', 'Rien, il était noir'],
      answer: 0,
      hint: 'En 2026, personne ne l’avait jamais vu.',
    },
    actionCard: { id: 'telephone', title: 'Régler mon téléphone', text: 'Une limite à l’application qui me prend le plus.' },
    sources: [S.mpesa, S.mpesaPaper],
  },

  // ---------------- Wing 2, Le Doute ----------------
  'salle-2': trial({
    id: 'salle-2', branch: 2, path: '/salle/2', wing: WINGS[2],
    title: 'Le Poste de Contrôle',
    subtitle: 'Un inspecteur vérifie que vous êtes humain.',
    defi: 'Deliwrapp & Co, To IA or not to BE',
    oneLine: 'Quelqu’un vérifie qui entre. Soyez vous-même.',
    fragment: 'Une cabine vitrée. Une chaise vide. Un tampon.',
    refusLine: '', lines: ['s2-in'], endLine: 's2-end', year: '',
    keywords: 'inspecteur turing controle humain ia chatbot doute',
  }),
  'passe-2': {
    id: 'passe-2', branch: 2, kind: 'passe', path: '/memoire/piece-vide', wing: WINGS[2],
    title: 'La Pièce vide',
    subtitle: 'Une pièce blanche, trop grande.',
    oneLine: 'Regardez bien. Il ne s’est rien passé.',
    fragment: 'Une pièce blanche. Un calendrier. Une chaise de cuisine.',
    refusLine: 'no-first', lines: ['pv-in', 'pv-at'], endLine: 'pv-out', year: '1995–2041',
    keywords: 'sante vaccin arn messager kariko weissman genome zhang biontech covid pandemie',
    people: ['Katalin Karikó et Drew Weissman', 'Zhang Yongzhen et son équipe', 'Uğur Şahin et Özlem Türeci'],
    archives: [
      {
        id: 'kariko', title: 'Revenue le lendemain', who: 'Katalin Karikó et Drew Weissman', year: '1995–2023', mark: 'Archives',
        text: '1995. Son université rétrograde Katalin Karikó. Personne ne veut payer pour l’ARN messager. Elle revient au laboratoire le lendemain. Prix Nobel 2023, avec Drew Weissman.',
        more: 'Pendant des années, on refuse de financer les recherches de Katalin Karikó sur l’ARN messager. En 1995, son université la rétrograde. Elle revient au laboratoire le lendemain. Avec Drew Weissman, rencontré devant une photocopieuse, elle trouve comment faire accepter cet ARN par le corps. Prix Nobel 2023.',
        source: S.kariko,
      },
      {
        id: 'genome', title: '29 903 lettres', who: 'Zhang Yongzhen et son équipe', year: '2020', mark: 'Archives',
        text: '11 janvier 2020, Shanghai. L’équipe de Zhang Yongzhen publie le génome du virus, gratuitement. Le monde entier peut le lire. Les premiers tests en partent.',
        more: 'Le 11 janvier 2020, l’équipe de Zhang Yongzhen, à Shanghai, publie en accès libre le génome du nouveau coronavirus : 29 903 lettres. Tout le monde peut le lire. Les premiers tests partent de ce texte.',
        source: S.genome,
      },
      {
        id: 'biontech', title: 'Mayence, 2008', who: 'Uğur Şahin et Özlem Türeci', year: '2008–2020', mark: 'Archives',
        text: 'Uğur Şahin et Özlem Türeci fondent une entreprise pour soigner le cancer. En 2020, leur méthode donne le premier vaccin à ARN messager autorisé.',
        more: 'Ils fondent BioNTech à Mayence en 2008 pour soigner le cancer. En 2020, ils mettent leur méthode au service d’un vaccin contre le Covid-19. C’est le premier vaccin à ARN messager autorisé. La pandémie a tué des millions de personnes. Elle aurait pu en tuer bien plus.',
        source: S.biontech,
      },
    ],
    futur: [
      { id: 'j0', title: 'Jour 0', who: 'Une station d’épuration', year: '2041', mark: 'Souvenir de 2046', text: '2041. Des capteurs dans les eaux usées repèrent un virus inconnu. Personne n’est malade.',
        more: 'Des capteurs dans les eaux usées d’une ville repèrent un virus inconnu. Personne n’est encore malade.' },
      { id: 'j2', title: 'Jour 2', who: 'Un laboratoire', year: '2041', mark: 'Souvenir de 2046', text: 'Son génome est partagé avec le monde entier.',
        more: 'Son génome est partagé avec le monde entier, comme en 2020. Gratuitement.' },
      { id: 'j5', title: 'Jour 5', who: 'Des chercheuses, sur trois continents', year: '2041', mark: 'Souvenir de 2046', text: 'Un vaccin est dessiné.',
        more: 'Un vaccin à ARN messager est dessiné.' },
      { id: 'j30', title: 'Jour 30', who: 'Une région', year: '2041', mark: 'Souvenir de 2046', text: 'La région est vaccinée. Presque personne n’en entendra parler.',
        more: 'La vaccination locale est finie. L’épidémie reste là où elle a commencé. Presque personne n’en entendra parler.' },
      { id: 'une', title: 'La une jamais imprimée', who: 'Une jamais imprimée', year: '2041', mark: 'Souvenir de 2046', text: '« LE MONDE CONFINÉ ». Prête, au cas où. Jamais servie.',
        more: 'Cette une était prête, au cas où. Elle n’a jamais servi.' },
    ],
    interaction: { title: 'La poignée de laiton', text: 'Poussez-la : trente jours plus tard.' },
    recall: {
      question: 'Dans la pièce blanche, qu’est-ce qui était accroché au mur ?',
      ideas: ['calendrier', '2041', 'une', 'journal', 'jours'],
      choices: ['Un calendrier de 2041', 'Un portrait de Selma', 'Une horloge arrêtée'],
      answer: 0,
      hint: 'Trente cases, une par jour.',
    },
    actionCard: { id: 'vaccins', title: 'Mes rappels', text: 'Vérifier mes vaccins, et ceux de quelqu’un que j’aime.' },
    sources: [S.kariko, S.karikoAchieve, S.nobel2023, S.genome, S.genomeFull, S.biontech],
  },
  'futur-2': {
    id: 'futur-2', branch: 2, kind: 'futur', path: '/memoire/vingt-watts', wing: WINGS[2],
    title: 'Vingt Watts',
    subtitle: 'Des machines noires. Une ampoule.',
    oneLine: 'Tout ça, pour finir une phrase.',
    fragment: 'Des coques noires. Au fond, une petite lumière chaude.',
    refusLine: 'no-first', lines: ['vw-in', 'vw-glass', 'vw-at'], year: '2007–2045',
    keywords: 'ia generative imagenet fei-fei li annotateurs 20 watts cerveau energie label humain',
    people: ['Fei-Fei Li', 'Les annotateurs d’ImageNet'],
    archives: [
      {
        id: 'imagenet', title: 'Apprendre aux machines à voir', who: 'Fei-Fei Li', year: '2007–2009', mark: 'Archives',
        text: 'Princeton, 2007. Fei-Fei Li veut que les machines voient. Il leur faut des millions d’images, et des gens pour dire ce qu’il y a dessus.',
        more: 'À Princeton, Fei-Fei Li veut apprendre aux machines à voir. Il leur faut des millions d’images, et quelqu’un pour dire ce qu’il y a dessus. Son équipe trouve ces personnes sur internet. La base ImageNet est publiée en 2009.',
        source: S.imagenetPaper,
      },
      {
        id: 'annotateurs', title: 'Chat. Chien. Vélo. Chat.', who: '49 000 annotateurs de 167 pays', year: '2007–2010', mark: 'Archives',
        text: 'De 2007 à 2010, 49 000 personnes de 167 pays décrivent des images une par une, payées à la tâche. L’IA est faite de ce travail.',
        more: 'De 2007 à 2010, 49 000 personnes de 167 pays, payées à la tâche, regardent des images une par une et disent ce qu’elles voient. L’intelligence artificielle qui apprendra à écrire et à dessiner est faite, dès le départ, de ce travail humain.',
        source: S.imagenet,
      },
      {
        id: 'vingt-watts', title: 'Vingt watts', who: 'Un cerveau humain', year: 'Toujours', mark: 'Archives',
        text: 'Un cerveau humain consomme environ vingt watts. Une petite ampoule. Il apprend, se souvient, invente. Un superordinateur consomme des millions de watts.',
        more: 'Un cerveau humain consomme environ 20 watts, à peu près une petite ampoule, même quand il ne fait rien. Il apprend, se souvient, invente. Un superordinateur, lui, en consomme des millions.',
        source: S.brainQbi,
      },
    ],
    futur: [
      {
        id: 'label', title: 'Cent pour cent humain', who: 'Des écrivains, des enseignants', year: '2031', mark: 'Souvenir de 2046',
        text: '2031. Les textes écrits par des humains deviennent précieux. Ils portent un label, comme le bio. À l’école, on écrit encore seul.',
        more: 'Les IA nourries de textes d’IA deviennent moins bonnes. Les textes écrits par des humains deviennent précieux. Chaque texte, image ou vidéo dit d’où il vient, et le travail humain porte un label, comme le bio. À l’école, on apprend encore à écrire seul, comme on apprenait le calcul mental.',
      },
      {
        id: 'ia-20w', title: 'Une IA de vingt watts', who: 'Des puces qui imitent les neurones', year: '2045', mark: 'Souvenir de 2046',
        text: '2045. Des puces copient la façon dont le cerveau calcule. Une IA consomme autant qu’une tête. Les grandes centrales deviennent des musées.',
        more: 'Les puces copient la façon dont le cerveau calcule. Une IA consomme à peu près autant qu’un cerveau. Les grandes centrales de 2025 deviennent des musées, comme celui-ci.',
      },
    ],
    interaction: { title: 'L’ampoule', text: 'Avancez jusqu’à elle. Retournez-vous.' },
    recall: {
      question: 'Qu’y avait-il sous verre, face aux machines ?',
      ideas: ['ampoule', 'lampe', '20', 'vingt'],
      choices: ['Une ampoule', 'Une carte graphique', 'Un téléphone'],
      answer: 0,
      hint: 'Vingt watts. Vous en avez une pareille.',
    },
    actionCard: { id: 'sans-ia', title: 'Écrire seul', text: 'Une semaine sans IA pour écrire. Même mal.' },
    sources: [S.imagenet, S.imagenetPaper, S.brain, S.brainQbi],
  },

  // ---------------- Wing 3, Le Courage ----------------
  'salle-3': trial({
    id: 'salle-3', branch: 3, path: '/salle/3', wing: WINGS[3],
    title: 'L’Atelier de Casse',
    subtitle: 'Le pire du web de 2026, en mur.',
    defi: 'Capgemini, Casse-site',
    oneLine: 'Ici, on a le droit de tout casser.',
    fragment: 'Un atelier. Des chaînes. Un mur qui clignote.',
    refusLine: 'no-s3', lines: ['s3-in'], endLine: 's3-lamp', year: '',
    keywords: 'casse briques mur web atelier capgemini',
  }),
  'passe-3': {
    id: 'passe-3', branch: 3, kind: 'passe', path: '/memoire/chaise-2100', wing: WINGS[3],
    title: 'La Chaise de 2100',
    subtitle: 'Une salle ronde. La mer aux fenêtres.',
    oneLine: 'Asseyez-vous. Elle est petite, c’est normal.',
    fragment: 'Une salle ronde. La mer aux fenêtres. Une petite chaise.',
    refusLine: 'no-first', lines: ['ch-in', 'ch-at'], endLine: 'ch-out', year: '2015–2039',
    keywords: 'climat accord de paris tony de brum iles marshall generations futures pays de galles chaise',
    people: ['Tony de Brum', 'Selina Leem', 'Sophie Howe'],
    archives: [
      {
        id: 'de-brum', title: 'La feuille de cocotier', who: 'Tony de Brum', year: '2015', mark: 'Archives',
        text: 'Paris, 2015. Tony de Brum, ministre des îles Marshall, entre en séance une feuille de cocotier à la veste. Il laisse le dernier mot à Selina Leem, 18 ans.',
        more: 'Ministre d’un pays qui dépasse à peine le niveau de la mer. Pendant des mois, en secret, il réunit pays riches et pays fragiles dans une « Coalition de la haute ambition ». À Paris, il entre dans la dernière séance avec une feuille de cocotier à la veste. Il laisse la parole finale à Selina Leem, 18 ans.',
        source: S.hac,
      },
      {
        id: 'accord', title: 'Un accord imparfait', who: 'La COP21, à Paris', year: '2015', mark: 'Archives',
        text: 'Décembre 2015. Presque tous les pays promettent : bien en dessous de 2 °C, si possible 1,5 °C. On n’y est pas. Le débat continue.',
        more: 'Adopté en décembre 2015, l’accord de Paris vise à garder le réchauffement bien en dessous de 2 °C, et si possible à 1,5 °C. Il n’y arrive pas encore. Il a changé la direction du monde, et il est toujours mis à l’épreuve.',
        source: S.npr15,
      },
      {
        id: 'retrait', title: 'Toujours à l’épreuve', who: 'Les États-Unis, puis tous les autres', year: '2026', mark: 'Archives',
        text: '27 janvier 2026. Le retrait des États-Unis prend effet. Presque tous les autres restent. Avec les politiques actuelles, le monde va vers 2,6 °C.',
        more: 'Le 27 janvier 2026, le retrait des États-Unis de l’accord prend effet. Presque tous les autres pays restent. Avec les politiques actuelles, le monde va vers environ 2,6 °C de réchauffement à la fin du siècle. Le travail continue.',
        source: S.harvard,
      },
      {
        id: 'galles', title: 'Une voix pour les suivants', who: 'Sophie Howe, pays de Galles', year: '2016', mark: 'Archives',
        text: 'Pays de Galles, 2016. Sophie Howe devient commissaire aux générations futures. Son travail : défendre ceux qui ne sont pas encore nés.',
        more: 'Une loi galloise de 2015 crée un commissaire aux générations futures. En février 2016, Sophie Howe devient la première : son travail est de défendre, dans chaque décision publique, les gens qui ne sont pas encore nés.',
        source: S.wales,
      },
    ],
    futur: [
      {
        id: 'siege-2100', title: 'Réservé aux habitants de 2100', who: 'Toutes les grandes négociations', year: '2039', mark: 'Souvenir de 2046',
        text: '2039. Chaque grande négociation a un représentant des générations futures. Il ne vote pas toujours. Il demande toujours pourquoi.',
        more: 'Chaque grande négociation compte désormais un représentant officiel des générations futures. Il ne vote pas toujours. Il demande toujours pourquoi. La petite chaise vient de cette salle.',
      },
    ],
    interaction: { title: 'La petite chaise', text: 'Asseyez-vous. Votez pour 2100.' },
    recall: {
      question: 'Dans la salle ronde, quelle chaise était différente ?',
      ideas: ['petite', 'enfant', 'milieu', '2100'],
      choices: ['La petite, au milieu', 'Celle du président', 'Aucune'],
      answer: 0,
      hint: 'Vous étiez plus bas que d’habitude.',
    },
    actionCard: { id: 'paris', title: 'Lire l’accord', text: 'Lire l’accord de Paris. Il tient en quelques pages.' },
    sources: [S.hac, S.debrumLeaf, S.hpr, S.npr15, S.leem, S.harvard, S.cat, S.wales, S.walesLaw],
  },
  'futur-3': {
    id: 'futur-3', branch: 3, kind: 'futur', path: '/memoire/chambre-forte', wing: WINGS[3],
    title: 'La Chambre forte',
    subtitle: 'Un tunnel dans la roche. Des tiroirs.',
    oneLine: 'Vous pouvez aussi vous arrêter là.',
    fragment: 'Une porte ronde en acier. Derrière, du noir.',
    refusLine: 'no-first', lines: ['cf-in'], endLine: 'last', year: '2008–2046',
    keywords: 'chambre forte lettre 2046 svalbard tiroirs pensee humaine fin',
    people: ['Vous'],
    archives: [
      {
        id: 'svalbard', title: 'Une graine de chaque', who: 'La Norvège, pour le monde', year: '2008', mark: 'Archives',
        text: '26 février 2008, Svalbard. Une montagne reçoit des graines de plus de cent pays. Au cas où.',
        more: 'Le 26 février 2008, dans une montagne du Svalbard, en Norvège, une réserve reçoit ses premières graines : des copies de semences venues de plus de cent pays. Au cas où.',
        source: S.svalbard,
      },
    ],
    futur: [
      {
        id: 'chambre', title: 'La chambre de la pensée', who: 'Tous ceux qui ont écrit seuls', year: '2046', mark: 'Souvenir de 2046',
        text: '2046. Sur le modèle du Svalbard, on garde ici des textes écrits sans aide. Chaque tiroir porte un nom. Le vôtre est vide.',
        more: 'Sur le modèle du Svalbard, une chambre forte garde des textes écrits par des humains, sans aide. Chaque tiroir porte un nom. Le vôtre est vide.',
      },
    ],
    interaction: { title: 'Une lettre à 2046', text: 'Écrivez, sans aide.' },
    sources: [S.svalbard],
  },
}

export const roomByPath = (path: string): RoomContent | undefined => Object.values(rooms).find((r) => r.path === path)

export const trialRooms = () => (['salle-1', 'salle-2', 'salle-3'] as TrialId[]).map((id) => rooms[id] as TrialRoom)
export const memoryRooms = () => (['passe-1', 'futur-1', 'passe-2', 'futur-2', 'passe-3', 'futur-3'] as MemoryId[]).map((id) => rooms[id] as MemoryRoom)

/** The finale asks one question per wing, from the first memory of the wing. */
export const RECALL_ROOMS: Record<Branch, MemoryId> = { 1: 'passe-1', 2: 'passe-2', 3: 'passe-3' }

export const actionCards = (): ActionCard[] => memoryRooms().flatMap((r) => (r.actionCard ? [r.actionCard] : []))

/** The temporary exhibition « 20 ans de Nuit de l’Info », closes at dawn. */
export interface ExpoPanel {
  id: string
  title: string
  year: string
  text: string
  mark: Cartel['mark']
  source?: Source
}

export const expo: ExpoPanel[] = [
  {
    id: 'premiere', title: 'La première nuit', year: '2007', mark: 'Archives', source: S.nuit,
    text: 'Mulhouse et Sophia Antipolis. 202 étudiants codent de 16 h 39 au lever du soleil.',
  },
  {
    id: 'quatre-mille', title: 'Plus de 4 000', year: '2019', mark: 'Archives', source: S.nuit,
    text: 'Treizième édition. 110 écoles, 50 défis.',
  },
  {
    id: 'vingtieme', title: 'La vingtième', year: '2026', mark: 'Archives',
    text: 'Cette nuit. Vous êtes dedans.',
  },
  {
    id: 'nuit-2031', title: 'Inventé à quatre heures', year: '2031', mark: 'Souvenir de 2046',
    text: 'Une équipe rate son défi et, pour rire, traduit la langue des signes sur un téléphone. Les gares l’ont toutes.',
  },
]
