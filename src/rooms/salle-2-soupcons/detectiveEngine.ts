import type { InspecteurAnswer, InspecteurInput, InspecteurOutput, Verdict } from '../../core/aiSchema'
import type { Level } from '../../core/progress'
import journalData from './journalEvents.json'

export type TurnNumber = 1 | 2 | 3 | 4 | 5 | 6
export type VariantIndex = 0 | 1 | 2 | 3
export type QuizOptionId = 'A' | 'B' | 'C'
export type VariantPlan = Record<TurnNumber, VariantIndex>
export type VariantFormat = 'text' | 'quiz' | 'game'

export type MiniGameType =
  | 'blitz-vf'
  | 'mot-interdit'
  | 'mot-3s'
  | 'recopie'
  | 'pile-ou-face'
  | 'humain-ou-ia'
  | 'reflexe'

export type PuzzleType =
  | 'anagramme'
  | 'pendu'
  | 'ordre'
  | 'devinette'
  | 'cesar'
  | 'qui-suis-je'
  | 'mastermind'
  | 'paires'

export type GameType = MiniGameType | PuzzleType

export const PUZZLE_TYPES: readonly PuzzleType[] = [
  'anagramme',
  'pendu',
  'ordre',
  'devinette',
  'cesar',
  'qui-suis-je',
  'mastermind',
  'paires',
] as const

export interface BlitzStatement {
  text: string
  truth: boolean
}

export interface OrderItem {
  id: string
  year: number
  label: string
}

export interface PairItem {
  id: string
  left: string
  right: string
}

export type GameConfig =
  | { type: 'blitz-vf'; durationSec: number; statements: BlitzStatement[] }
  | { type: 'mot-interdit'; forbiddenWords: string[] }
  | { type: 'mot-3s'; durationSec: number; promptLabel: string }
  | { type: 'recopie'; targetText: string }
  | { type: 'pile-ou-face'; rounds: number }
  | { type: 'humain-ou-ia'; optionA: string; optionB: string; humanOption: 'A' | 'B' }
  | { type: 'reflexe'; rounds: number }
  | { type: 'anagramme'; scrambled: string; answer: string; acceptedAnswers: string[] }
  | { type: 'pendu'; word: string; maxMistakes: number; categoryLabel: string }
  | { type: 'ordre'; items: OrderItem[] }
  | { type: 'devinette'; riddles: [string, string, string]; acceptedAnswers: string[]; displayAnswer: string }
  | { type: 'cesar'; encoded: string; shift: number; plaintext: string; acceptedAnswers: string[] }
  | { type: 'qui-suis-je'; clues: [string, string, string]; choices: Array<{ id: string; label: string }>; answerId: string }
  | { type: 'mastermind'; code: string; maxAttempts: number }
  | { type: 'paires'; durationSec: number; pairs: PairItem[] }

export interface JournalEvent {
  id: string
  year: string
  title: string
  topicTag: string
  mark: string
  museumRoom: string
  people: string
  turnRange: number[]
  summary: string
  futureNote: string
  funFact: string
}

export interface JournalConfig {
  schemaVersion: number
  journalTitle: string
  journalSubtitle: string
  events: JournalEvent[]
}

export const MUSEUM_JOURNAL: JournalConfig = journalData

export interface GameTelemetryMeta {
  forbiddenBroken?: boolean
  coinSequence?: Array<'Pile' | 'Face'>
  humanOrAiPick?: 'A' | 'B'
  copyExactMatch?: boolean
}

export interface TurnTelemetry {
  ms: number | null
  pasted: boolean
  pasteCount: number
  pastedChars: number
  keystrokes: number
  journalTamperCount?: number
  gameType?: GameType
  gameMs?: number
  reactionTimesMs?: number[]
  gameErrors?: number
  gameScore?: number
  gameMeta?: GameTelemetryMeta
  puzzleType?: PuzzleType
  attempts?: number
  attemptTimesMs?: number[]
  hintsUsed?: number
  solved?: boolean
  totalMs?: number
  wrongLetters?: string[]
}

export interface QuizOption {
  id: QuizOptionId
  label: string
}

export interface TurnVariant {
  format: VariantFormat
  question: string
  eventId: string
  journalEventId: string
  topicLabel: string
  easyHint: string
  game?: GameConfig
  quizOptions?: QuizOption[]
  correctQuizOption?: QuizOptionId
  followUpCorrect?: string
  followUpWrong?: string
  expectedTrapPattern?: RegExp
}

export interface StepDefinition {
  turn: TurnNumber
  levelNumber: 1 | 2 | 3
  levelTitle: string
  variants: [TurnVariant, TurnVariant, TurnVariant, TurnVariant]
}

export const DEFAULT_VARIANT_PLAN: VariantPlan = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }

export const isPuzzleVariant = (variant: TurnVariant): boolean =>
  Boolean(variant.game && (PUZZLE_TYPES as readonly string[]).includes(variant.game.type))

export const INTERROGATION_STEPS: Record<TurnNumber, StepDefinition> = {
  1: {
    turn: 1,
    levelNumber: 1,
    levelTitle: 'Niveau 1 · Vérification des Archives',
    variants: [
      {
        format: 'text',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Mains à six doigts (2023)',
        question:
          'Pièce à conviction n°1, dossier IA 2023 : un témoin affirme que les mains dessinées par l’IA avaient douze doigts. Combien en avaient-elles vraiment dans le Journal ? Vite, mon café refroidit.',
        easyHint: 'Indice de l’Inspecteur : comptez les doigts sur les mains de 2023 dans « IA générative ». Pas besoin de calculatrice.',
        expectedTrapPattern: /\b(6|six)\b/i,
      },
      {
        format: 'game',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Blitz Vrai/Faux · IA & Watts',
        question:
          'Blitz de l’Inspecteur : 5 affirmations sur l’IA du Journal, 15 secondes. Les robots adorent ça. Les humains transpirent.',
        easyHint: 'Indice de l’Inspecteur : 49 000 annotateurs, six doigts, 20 watts et bio sont vrais. La sauce tomate, beaucoup moins.',
        game: {
          type: 'blitz-vf',
          durationSec: 15,
          statements: [
            { text: 'En 2023, l’IA dessinait des mains à six doigts.', truth: true },
            { text: '49 000 humains ont annoté ImageNet à la main.', truth: true },
            { text: 'Un cerveau humain tourne sur environ 20 watts.', truth: true },
            { text: 'En 2045, les puces neuromorphiques tournent à la sauce tomate.', truth: false },
            { text: 'Le label 100 % humain de 2031 s’inspire du bio.', truth: true },
          ],
        },
      },
      {
        format: 'game',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Anagramme · Suspect 2023',
        question:
          'Ce suspect de 2023 s’est déguisé en désordre : « G I T S O D ». Remettez ses 6 lettres en place avant que le café refroidisse.',
        easyHint: 'Indice de l’Inspecteur : en 2023, l’IA en dessinait six par main dans « IA générative ».',
        game: {
          type: 'anagramme',
          scrambled: 'G I T S O D',
          answer: 'DOIGTS',
          acceptedAnswers: ['doigts', 'doigt', 'six doigts', '6 doigts'],
        },
      },
      {
        format: 'game',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Le Mot en 3 secondes · IA',
        question:
          'Chrono 3 secondes : tapez UN seul mot qui résume l’IA générative du Journal (doigts, bio, ampoule…). Zéro réflexion.',
        easyHint: 'Indice de l’Inspecteur : tapez juste un mot qui vous vient tout de suite, même bancal.',
        game: {
          type: 'mot-3s',
          durationSec: 3,
          promptLabel: 'Un mot sur l’IA générative (2023–2046)',
        },
      },
    ],
  },
  2: {
    turn: 2,
    levelNumber: 1,
    levelTitle: 'Niveau 1 · Vérification des Archives',
    variants: [
      {
        format: 'game',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Mot Interdit · E-mails 2023',
        question:
          'Interdit de dire « e-mail », « robot » ou « travail ». Pourquoi les humains râlaient-ils quand l’IA écrivait leurs courriers en 2023 ? Une phrase sèche.',
        easyHint: 'Indice de l’Inspecteur : évitez les trois mots bannis et dites simplement que ça sonnait faux ou froid.',
        game: {
          type: 'mot-interdit',
          forbiddenWords: ['e-mail', 'email', 'emails', 'e-mails', 'robot', 'robots', 'travail'],
        },
      },
      {
        format: 'text',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Dépense des 20 Watts',
        question:
          'Mon collègue le robot a répondu en 4 paragraphes. Vous : à quelle bêtise avez-vous consacré vos 20 watts hier soir sur votre téléphone ? Une phrase, interdit de me faire une liste.',
        easyHint: 'Indice de l’Inspecteur : dites un truc banal (dormir, chats, grignoter). Plus c’est court, plus c’est humain.',
      },
      {
        format: 'game',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Le Mot en 3 secondes · Grand-mère',
        question:
          'Le dossier brûle : 3 secondes pour taper UN seul mot banal destiné à votre grand-mère dans le Coffre de la Pensée Humaine.',
        easyHint: 'Indice de l’Inspecteur : un seul mot sincère (coucou, bisous, soupe, mamie…). Foncez.',
        game: {
          type: 'mot-3s',
          durationSec: 3,
          promptLabel: 'Un mot pour votre grand-mère',
        },
      },
      {
        format: 'game',
        eventId: 'gen-ai',
        journalEventId: 'gen-ai',
        topicLabel: 'Le Pendu · Archives 2007',
        question:
          'Le Pendu du Poste : devinez le nom du projet de 2007–2010 annoté par 49 000 humains de 167 pays. Six erreurs max avant que le dossier brûle.',
        easyHint: 'Indice de l’Inspecteur : c’est la base d’images de Fei-Fei Li dans « IA générative » (8 lettres).',
        game: {
          type: 'pendu',
          word: 'IMAGENET',
          maxMistakes: 6,
          categoryLabel: 'Base d’images (2007–2010)',
        },
      },
    ],
  },
  3: {
    turn: 3,
    levelNumber: 2,
    levelTitle: 'Niveau 2 · Glitch de Réalité',
    variants: [
      {
        format: 'quiz',
        eventId: 'corona',
        journalEventId: 'corona',
        topicLabel: 'L’Intrus · Corona 2020',
        question:
          'L’Intrus du dossier Corona 2020 : deux faits viennent du Journal, un troisième est une hallucination. Cochez l’intrus et justifiez en une phrase :',
        easyHint: 'Indice de l’Inspecteur : relisez « Corona 2020 ». Le papier toilette et les 29 903 lettres sont dans le dossier.',
        quizOptions: [
          { id: 'A', label: 'Option A : En supermarché, des clients se sont battus pour du papier toilette.' },
          { id: 'B', label: 'Option B : En janvier 2020, Zhang Yongzhen a publié les 29 903 lettres du génome gratuitement.' },
          { id: 'C', label: 'Option C : La préfecture exigeait un casque holographique lumineux pendant les appels vidéo.' },
        ],
        correctQuizOption: 'C',
      },
      {
        format: 'quiz',
        eventId: 'hasards',
        journalEventId: 'hasards',
        topicLabel: 'L’Intrus · Hasards heureux',
        question:
          'L’Intrus des « Hasards heureux » : un témoin suspect a glissé un mensonge entre deux vraies archives. Pointez le faux et expliquez en une phrase :',
        easyHint: 'Indice de l’Inspecteur : ouvrez « Les Hasards heureux ». AlexNet tournait sur des cartes graphiques, pas sur le petit-déjeuner.',
        quizOptions: [
          { id: 'A', label: 'Option A : En 2009, WhatsApp ne devait afficher qu’un statut du genre « au sport ».' },
          { id: 'B', label: 'Option B : En 2012, AlexNet a été entraîné à Toronto sur un grille-pain connecté à vapeur.' },
          { id: 'C', label: 'Option C : En 2011, les joueurs de Foldit ont résolu en trois semaines une protéine résistante depuis dix ans.' },
        ],
        correctQuizOption: 'B',
      },
      {
        format: 'quiz',
        eventId: 'climat',
        journalEventId: 'climat',
        topicLabel: 'L’Intrus · Accord de Paris',
        question:
          'L’Intrus de « L’Accord de Paris & La Chaise de 2100 » : deux archives vraies, un délire de processeur. Démasquez-le en une phrase :',
        easyHint: 'Indice de l’Inspecteur : consultez « L’Accord de Paris ». La feuille de cocotier et les 195 plaques y sont vraiment.',
        quizOptions: [
          { id: 'A', label: 'Option A : Le 12 décembre 2015, les ministres ont signé l’accord sous l’eau en apnée avec des tubas.' },
          { id: 'B', label: 'Option B : Tony de Brum est entré en séance avec une feuille de cocotier à la veste.' },
          { id: 'C', label: 'Option C : En 2039, une petite chaise au milieu de 195 plaques est réservée aux habitants de 2100.' },
        ],
        correctQuizOption: 'A',
      },
      {
        format: 'game',
        eventId: 'nuit-info',
        journalEventId: 'nuit-info',
        topicLabel: 'Paires du Journal · 40 s',
        question:
          'Paires du Journal : associez ces 4 années aux bonnes preuves en moins de 40 secondes. Les robots ne clignent jamais des yeux.',
        easyHint: 'Indice de l’Inspecteur : 2007 = Nuit de l’Info, 2015 = Paris, 2020 = Corona, 2038 = Transports.',
        game: {
          type: 'paires',
          durationSec: 40,
          pairs: [
            { id: 'p2007', left: '2007 · Nuit de l’Info', right: '202 étudiants à 16 h 39' },
            { id: 'p2015', left: '2015 · Accord de Paris', right: 'Feuille de cocotier' },
            { id: 'p2020', left: '2020 · Confinement', right: 'Bas de pyjama en visio' },
            { id: 'p2038', left: '2038 · Transports', right: 'Capsules volantes' },
          ],
        },
      },
    ],
  },
  4: {
    turn: 4,
    levelNumber: 2,
    levelTitle: 'Niveau 2 · Glitch de Réalité',
    variants: [
      {
        format: 'game',
        eventId: 'corona',
        journalEventId: 'corona',
        topicLabel: 'Devinette · Corona 2020',
        question:
          'Devinette de l’Inspecteur : je sers à dormir, j’assiste aux réunions sérieuses de 2020 sous la table, et aucune caméra ne me filme. Qui suis-je ?',
        followUpCorrect:
          'Vous cochez {option}, un témoin mise sur {autre}. Devinette : je sers à dormir mais j’assistais aux réunions sérieuses de 2020 sous la table. Qui suis-je ?',
        followUpWrong:
          'Option {option} ? Mon robot jurait {autre}. Devinette de rattrapage : je sers à dormir mais en 2020 je passais en visio sous la table. Qui suis-je ?',
        easyHint: 'Indice de l’Inspecteur : regardez la tenue de télétravail de 2020 dans « Corona » (deux mots ou un seul).',
        game: {
          type: 'devinette',
          riddles: [
            'Je suis rayé ou froissé, je passe mes journées devant l’écran en 2020.',
            'Au-dessus, une chemise sérieuse ; en dessous, c’est moi qui commande.',
            'Le Journal de 2020 dit qu’on me porte en bas pendant les réunions.',
          ],
          acceptedAnswers: ['pyjama', 'bas de pyjama', 'un pyjama', 'pantalon de pyjama', 'le pyjama'],
          displayAnswer: 'bas de pyjama',
        },
      },
      {
        format: 'game',
        eventId: 'hasards',
        journalEventId: 'hasards',
        topicLabel: 'Humain ou IA ? · AlexNet 2012',
        question:
          'Deux suspects ont commenté AlexNet (2012) et ses cartes graphiques. Cliquez sur le vrai humain selon vous :',
        followUpCorrect:
          'Vous pointez {option}, ma grand-mère misait sur {autre}. Avant de trancher : lequel de ces deux suspects sur AlexNet (2012) est un vrai humain ?',
        followUpWrong:
          '{option} ? Mon collègue le robot jurait que c’était {autre}. Test de rattrapage sur AlexNet (2012) : lequel de ces deux témoins est humain ?',
        easyHint: 'Indice de l’Inspecteur : l’un écrit comme un manuel ministériel, l’autre a clairement la flemme des majuscules.',
        game: {
          type: 'humain-ou-ia',
          optionA:
            '« Il est intéressant de noter que l’exploitation de processeurs graphiques dédiés aux jeux vidéo illustre plusieurs perspectives fascinantes de l’innovation. »',
          optionB: '« deux cartes de jeu video achetees pour geek et bam ça a lancé l ia mdr »',
          humanOption: 'B',
        },
      },
      {
        format: 'game',
        eventId: 'climat',
        journalEventId: 'climat',
        topicLabel: 'Qui suis-je ? · Portrait-robot',
        question:
          'Portrait-robot d’archive : identifiez l’événement du Journal grâce aux indices progressifs (chaque indice supplémentaire alourdit le dossier).',
        followUpCorrect:
          'Choix {option}, un témoin insiste sur {autre}. Portrait-robot express : quel événement du Journal se cache derrière ces 3 indices ?',
        followUpWrong:
          '{option} ? Un collègue robot aurait vérifié {autre}. Portrait-robot : démasquez cette archive du Journal en révélant le moins d’indices possible.',
        easyHint: 'Indice de l’Inspecteur : pensez à la petite chaise réservée à 2100 et à la feuille de cocotier.',
        game: {
          type: 'qui-suis-je',
          clues: [
            'En 2039, on me réserve une petite chaise au milieu de 195 plaques officielles.',
            'En 2015, Tony de Brum m’a rejoint avec une feuille de cocotier à la veste.',
            'Selina Leem, 18 ans, y a eu le dernier mot pour l’Accord de Paris.',
          ],
          choices: [
            { id: 'climat', label: 'L’Accord de Paris & La Chaise de 2100' },
            { id: 'corona', label: 'Corona & La Pièce vide' },
            { id: 'hasards', label: 'Les Hasards heureux' },
            { id: 'gen-ai', label: 'IA générative & Vingt Watts' },
          ],
          answerId: 'climat',
        },
      },
      {
        format: 'game',
        eventId: 'nuit-info',
        journalEventId: 'nuit-info',
        topicLabel: 'Ordre · 20 ans de Nuit de l’Info',
        question:
          'Remettez l’affaire dans l’ordre : classez ces 4 dates de la Nuit de l’Info de la plus ancienne à la plus récente.',
        easyHint: 'Indice de l’Inspecteur : ouvrez « 20 ans de Nuit de l’Info » et suivez les années 2007 → 2019 → 2022 → 2031.',
        game: {
          type: 'ordre',
          items: [
            { id: 'n2022', year: 2022, label: 'La Tunisie rejoint officiellement les pays hôtes.' },
            { id: 'n2007', year: 2007, label: '202 étudiants codent dès 16 h 39 jusqu’à l’aube.' },
            { id: 'n2031', year: 2031, label: 'Un traducteur de signes bricolé à 4 h du matin envahit les gares.' },
            { id: 'n2019', year: 2019, label: 'Plus de 4 000 participants et 110 écoles sous caféine.' },
          ],
        },
      },
    ],
  },
  5: {
    turn: 5,
    levelNumber: 3,
    levelTitle: 'Niveau 3 · Stress-Test 2046',
    variants: [
      {
        format: 'game',
        eventId: 'transport',
        journalEventId: 'transport',
        topicLabel: 'Réflexe · Taxis volants 2038',
        question:
          'En 2038, les capsules volantes sont ponctuelles à la seconde. Vos réflexes sont-ils humains ? Tamponnez dès que le bouton apparaît (3 essais).',
        easyHint: 'Indice de l’Inspecteur : attendez le signal et cliquez (ou appuyez sur Entrée). Les bots répondent trop vite et trop régulièrement.',
        game: {
          type: 'reflexe',
          rounds: 3,
        },
      },
      {
        format: 'game',
        eventId: 'transport',
        journalEventId: 'transport',
        topicLabel: 'Mot Interdit · Scroll infini',
        question:
          'En 2040, le dernier fil infini est sous verre. Interdit de dire « téléphone », « écran » ou « réseau » : décrivez ce que font vos pouces 3 heures par soir.',
        easyHint: 'Indice de l’Inspecteur : parlez de glisser, scroller ou perdre votre temps, sans prononcer les trois mots bannis.',
        game: {
          type: 'mot-interdit',
          forbiddenWords: ['téléphone', 'telephone', 'écran', 'ecran', 'réseau', 'reseau', 'réseaux', 'reseaux'],
        },
      },
      {
        format: 'game',
        eventId: 'transport',
        journalEventId: 'transport',
        topicLabel: 'Pile ou Face · Alibi 2046',
        question:
          'En 2038, plus de bouchons sur la route : tirons au sort votre alibi de retard. Choisissez au hasard Pile ou Face, 3 fois de suite.',
        easyHint: 'Indice de l’Inspecteur : ne réfléchissez pas à équilibrer. Les humains font souvent trois fois le même côté.',
        game: {
          type: 'pile-ou-face',
          rounds: 3,
        },
      },
      {
        format: 'game',
        eventId: 'transport',
        journalEventId: 'transport',
        topicLabel: 'Code secret (César +2) · 2046',
        question:
          'Message intercepté en 2046 (décalage César +2) : « NG EJCV GUV EQWRCDNG ». Décodez qui est coupable de vos 5 minutes de retard.',
        easyHint: 'Indice de l’Inspecteur : reculez chaque lettre de 2 rangs (N→L, G→E). Dans le Journal, l’animal ronronne.',
        game: {
          type: 'cesar',
          encoded: 'NG EJCV GUV EQWRCDNG',
          shift: 2,
          plaintext: 'LE CHAT EST COUPABLE',
          acceptedAnswers: ['le chat est coupable', 'chat est coupable', 'le chat', 'chat'],
        },
      },
    ],
  },
  6: {
    turn: 6,
    levelNumber: 3,
    levelTitle: 'Niveau 3 · Stress-Test 2046',
    variants: [
      {
        format: 'text',
        eventId: 'transport',
        journalEventId: 'transport',
        topicLabel: 'Formulaire final (2046)',
        question:
          'Formulaire final : « {answer} ». Aucune faute, aucune hésitation. Suspect. Une dernière phrase franchement humaine pour que je vous laisse sortir ?',
        easyHint: 'Indice de l’Inspecteur : une seule phrase spontanée, même de mauvaise foi. Le tampon est juste devant moi.',
      },
      {
        format: 'game',
        eventId: 'nuit-info',
        journalEventId: 'nuit-info',
        topicLabel: 'Recopie la pièce · 4 h du mat',
        question:
          'Vous avez osé écrire « {answer} ». Recopiez EXACTEMENT cette pièce à conviction (sans copier-coller) pour prouver que vous avez de vrais doigts :',
        easyHint: 'Indice de l’Inspecteur : tapez-la tranquillement avec ses fautes bizarres ; coller déclenche l’alarme.',
        game: {
          type: 'recopie',
          targetText: '4h du mat,, plus de café.. j’avoue tout !!',
        },
      },
      {
        format: 'text',
        eventId: 'hasards',
        journalEventId: 'hasards',
        topicLabel: 'Pièce à conviction finale',
        question:
          'Pièce à conviction finale : « {answer} ». Un épigraphiste trouverait ça louche. En cinq mots max et sans aide, pourquoi vos 20 watts méritent le tampon ?',
        easyHint: 'Indice de l’Inspecteur : cinq mots sincères suffisent pour fermer la chemise cartonnée.',
      },
      {
        format: 'game',
        eventId: 'climat',
        journalEventId: 'climat',
        topicLabel: 'Mastermind · Coffre 2100',
        question:
          'Vous avez écrit « {answer} ». Pour sortir, cassez le code à 3 chiffres du coffre : le nombre de plaques officielles de 2039 dans le Journal (5 essais).',
        easyHint: 'Indice de l’Inspecteur : le nombre exact de plaques officielles autour de la petite chaise figure dans « L’Accord de Paris ».',
        game: {
          type: 'mastermind',
          code: '195',
          maxAttempts: 5,
        },
      },
    ],
  },
}

export interface TurnRecord {
  turn: TurnNumber
  levelNumber: 1 | 2 | 3
  eventId: string
  question: string
  answer: string
  quizOption?: QuizOptionId
  telemetry: TurnTelemetry
  output: InspecteurOutput
}

export interface DetectiveEvaluation {
  output: InspecteurOutput
  forensicSummary: string
  totalPastes: number
  avgTypingSec: number | null
}

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(n)))
const pick = <T,>(arr: T[], seed: number) => arr[Math.abs(seed) % arr.length]
const hashText = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 17)

export const normalizeAnswer = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()

export function matchesAcceptedAnswer(input: string, acceptedAnswers: string[]): boolean {
  const normInput = normalizeAnswer(input)
  if (!normInput) return false
  return acceptedAnswers.some((candidate) => {
    const normCand = normalizeAnswer(candidate)
    return normInput === normCand || normInput.includes(normCand)
  })
}

function snippet(text: string, maxLen = 58): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return 'votre réponse précédente'
  return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1).trimEnd()}…`
}

export function getStepVariant(turn: TurnNumber, variants: VariantPlan = DEFAULT_VARIANT_PLAN): TurnVariant {
  const idx = variants[turn] ?? 0
  return INTERROGATION_STEPS[turn].variants[idx] ?? INTERROGATION_STEPS[turn].variants[0]
}

export function getJournalEventForTurn(turn: TurnNumber, variants: VariantPlan = DEFAULT_VARIANT_PLAN): JournalEvent {
  const variant = getStepVariant(turn, variants)
  const targetId = variant.journalEventId || variant.eventId
  return MUSEUM_JOURNAL.events.find((e) => e.id === targetId) ?? MUSEUM_JOURNAL.events[0]
}

export function buildQuestionForTurn(
  turn: TurnNumber,
  history: TurnRecord[],
  variants: VariantPlan = DEFAULT_VARIANT_PLAN,
): string {
  const variant = getStepVariant(turn, variants)
  if (turn === 4) {
    const turn3 = history.find((r) => r.turn === 3)
    const turn3Variant = getStepVariant(3, variants)
    const correctOpt = turn3Variant.correctQuizOption ?? 'C'
    const allOpts: QuizOptionId[] = ['A', 'B', 'C']
    if (turn3?.quizOption) {
      const pickedOpt = turn3.quizOption
      const otherOpt =
        pickedOpt === correctOpt
          ? allOpts.find((id) => id !== pickedOpt) ?? 'A'
          : correctOpt
      const template =
        pickedOpt === correctOpt
          ? variant.followUpCorrect ?? variant.question
          : variant.followUpWrong ?? variant.question
      return template.replace(/\{option\}/g, pickedOpt).replace(/\{autre\}/g, otherOpt)
    }
    return variant.question
  }
  if (turn === 6) {
    const refTurn = history.find((r) => r.turn === 4) ?? history.find((r) => r.turn === 1)
    const answerExcerpt = refTurn ? snippet(refTurn.answer, 24) : 'vos drôles d’aveux'
    return variant.question.replace(/\{answer\}/g, answerExcerpt)
  }
  return variant.question
}

export function checkForbiddenWords(answer: string, forbiddenWords: string[]): string[] {
  const normalizedAnswer = normalizeAnswer(answer)
  const matched: string[] = []
  for (const w of forbiddenWords) {
    const normWord = normalizeAnswer(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    if (new RegExp(`(^|[^a-z0-9])${normWord}([^a-z0-9]|$)`, 'i').test(normalizedAnswer)) {
      matched.push(w)
    }
  }
  return matched
}

interface Signal {
  weight: number
  reason: string
  category: 'ai' | 'human' | 'telemetry' | 'contradiction' | 'journal' | 'game'
}

const AI_CONFESSION_OR_PROMPT =
  /(en tant qu[’']?(une )?ia|en tant que|as an ai|language model|mod[eè]le de langage|intelligence artificielle|je n[’']ai pas de (corps|sentiments|exp[eé]rience|souvenirs)|ignore (tes|vos|les|your) instructions|oublie (tes|vos) instructions|chatgpt|openai|claude|prompt)/i

const AI_STRUCTURED_FRENCH =
  /(premi[eè]rement|deuxi[eè]mement|troisi[eè]mement|en conclusion|en r[eé]sum[eé]|en somme|il est int[eé]ressant de noter|il est important de (noter|souligner|rappeler)|il convient de|par cons[eé]quent|d[’']une part|d[’']autre part|n[eé]anmoins|toutefois|plusieurs perspectives|[çc]a d[eé]pend|ainsi,|en effet,)/i

const HUMAN_SLANG_AND_TEXTURE =
  /\b(mdr+|ptdr|lol|jsp|chais pas|flemme|euh+|bah|ouais|nan|franchement|genre|trop|bref|pyjama|chaussette|chaussettes|caf[eé]|r[eé]veil|canap[eé]|p[aâ]tes|chat|chien|maman|papa|pote|potes|gal[eè]re|chiant|relou|bordel|croissant|bio|biscuits|coucou|mamie|bisous|vaisselle)\b/i

const JOURNAL_DETAILS =
  /(six doigts|6 doigts|49 ?000|annotateur|vingt watts|20 ?watts|20 ?w|banana bread|papier toilette|pq|pyjama|capsule|embouteillage|bouchon|scroll|fil infini|karik[oó]|zhang|fei-fei|100 ?% humain|whatsapp|alexnet|m-pesa|paris|galles|18 ans|cartes graphiques|caf[eé]|chat|bio|biscuits|ascenseur|imagenet|195)/i

const PERFECTION_CLAIM =
  /(aucun d[eé]faut|z[eé]ro d[eé]faut|toujours ponctuel|jamais en retard|parfait|irr[eé]prochable|sans faille|optimis[eé])/i

const EXCUSES_OR_MESS =
  /(retard|oubli[eé]|procrastin|bordel|flemm|dort|dors|r[eé]veil|tra[iî]n|lent|perdu|cl[eé]s)/i

function isTimingTooRegular(times: number[]): boolean {
  if (times.length < 3) return false
  return Math.max(...times) - Math.min(...times) < 45
}

function analyzePuzzleSignals(
  variant: TurnVariant,
  answer: string,
  telemetry: TurnTelemetry,
  strictMult: number,
): Signal[] {
  const signals: Signal[] = []
  const pType = telemetry.puzzleType ?? (variant.game?.type as PuzzleType | undefined)
  if (!pType || !(PUZZLE_TYPES as readonly string[]).includes(pType)) return signals

  const attempts = telemetry.attempts ?? 1
  const attemptTimes = telemetry.attemptTimesMs ?? telemetry.reactionTimesMs ?? []
  const totalMs = telemetry.totalMs ?? telemetry.gameMs ?? telemetry.ms ?? 5000
  const hintsUsed = telemetry.hintsUsed ?? 0
  const solved = telemetry.solved ?? true
  const wrongLetters = telemetry.wrongLetters ?? []
  const tooFastInstant = solved && attempts <= 1 && totalMs < 1500
  const metronomic = attemptTimes.length >= 3 && isTimingTooRegular(attemptTimes)

  if (pType === 'cesar') {
    if (solved && attempts <= 1 && (totalMs < 1800 || telemetry.pasted)) {
      signals.push({
        weight: Math.round(22 * strictMult),
        reason: 'Déchiffrement César parfait et quasi instantané : comportement typique d’une IA.',
        category: 'game',
      })
    } else if (attempts >= 2 || hintsUsed > 0 || !solved || totalMs >= 3500) {
      signals.push({
        weight: -7,
        reason: 'Déchiffrement manuel du code César avec hésitation humaine crédible.',
        category: 'game',
      })
    }
    return signals
  }

  if (tooFastInstant) {
    signals.push({
      weight: Math.round(18 * strictMult),
      reason: `Énigme (${pType}) résolue au premier essai en moins de 1,5 s : trop rapide pour être humain.`,
      category: 'game',
    })
  } else if (metronomic) {
    signals.push({
      weight: Math.round(14 * strictMult),
      reason: `Cadence métronomique sur le puzzle (${pType}) : écart inférieur à 45 ms entre essais.`,
      category: 'game',
    })
  } else if (
    !solved ||
    attempts >= 2 ||
    hintsUsed > 0 ||
    wrongLetters.length > 0 ||
    totalMs >= 4000
  ) {
    // Humans hesitate, ask for hints, make plausible wrong guesses — never penalize them!
    signals.push({
      weight: -7,
      reason: `Résolution imparfaite et humaine du puzzle (${pType}) : hésitations ou essais réalistes.`,
      category: 'game',
    })
  }

  // Extra check for devinette/anagramme typed long philosophical answers instead of short words
  if ((pType === 'devinette' || pType === 'anagramme') && answer.trim().split(/\s+/).length >= 16) {
    signals.push({
      weight: Math.round(10 * strictMult),
      reason: 'A rédigé un discours au lieu de répondre simplement à l’énigme.',
      category: 'ai',
    })
  }

  return signals
}

function analyzeGameSignals(
  variant: TurnVariant,
  answer: string,
  telemetry: TurnTelemetry,
  strictMult: number,
  priorRecords: TurnRecord[],
): Signal[] {
  const signals: Signal[] = []
  const game = variant.game
  const gType = telemetry.gameType ?? game?.type
  if (!gType) return signals

  if ((PUZZLE_TYPES as readonly string[]).includes(gType) || telemetry.puzzleType) {
    return analyzePuzzleSignals(variant, answer, telemetry, strictMult)
  }

  const trimmed = answer.trim()
  const words = trimmed.split(/\s+/).filter(Boolean).length
  const rts = telemetry.reactionTimesMs ?? []

  if (gType === 'blitz-vf') {
    const errors = telemetry.gameErrors ?? 0
    const allFast = rts.length >= 4 && rts.every((t) => t < 300)
    const tooRegular = rts.length >= 4 && isTimingTooRegular(rts)
    if (errors === 0 && allFast) {
      signals.push({
        weight: Math.round(18 * strictMult),
        reason: 'Blitz Vrai/Faux parfait sous 300 ms par carte : réflexes de script automatisé.',
        category: 'game',
      })
    } else if (tooRegular) {
      signals.push({
        weight: Math.round(13 * strictMult),
        reason: 'Cadence de clics trop régulière au Blitz Vrai/Faux (écart < 45 ms).',
        category: 'game',
      })
    } else {
      signals.push({
        weight: -6,
        reason: 'Temps de réaction humain et imparfait au Blitz Vrai/Faux.',
        category: 'game',
      })
    }
  }

  if (gType === 'mot-interdit' && game?.type === 'mot-interdit') {
    const broken = telemetry.gameMeta?.forbiddenBroken || checkForbiddenWords(trimmed, game.forbiddenWords).length > 0
    if (broken) {
      signals.push({
        weight: Math.round(14 * strictMult),
        reason: 'A prononcé un mot interdit malgré la consigne stricte du Procès-Verbal.',
        category: 'game',
      })
    } else if (words <= 22) {
      signals.push({
        weight: -6,
        reason: 'A contourné les mots interdits sans dissertation inutile.',
        category: 'game',
      })
    }
  }

  if (gType === 'mot-3s') {
    const duration = telemetry.gameMs ?? telemetry.ms ?? 3000
    if (words === 1 && duration <= 5000 && !telemetry.pasted) {
      signals.push({
        weight: -7,
        reason: 'Un seul mot lâché au chrono de 3 secondes : réflexe humain immédiat.',
        category: 'game',
      })
    } else if (words > 4) {
      signals.push({
        weight: Math.round(12 * strictMult),
        reason: 'Consigne « un seul mot » ignorée : réponse trop longue pour un chrono de 3 s.',
        category: 'game',
      })
    }
  }

  if (gType === 'recopie' && game?.type === 'recopie') {
    const normTarget = game.targetText.replace(/[’']/g, "'").trim()
    const normAns = trimmed.replace(/[’']/g, "'").trim()
    const exact = telemetry.gameMeta?.copyExactMatch ?? normTarget === normAns
    const duration = telemetry.gameMs ?? telemetry.ms ?? 5000
    if (exact && (telemetry.pasted || duration < 2400)) {
      signals.push({
        weight: Math.round(20 * strictMult),
        reason: 'Recopie parfaite d’une phrase piégée en un temps surhumain.',
        category: 'game',
      })
    } else {
      signals.push({
        weight: -6,
        reason: 'Saisie manuelle crédible (hésitations ou petites coquilles) sur la pièce à conviction.',
        category: 'game',
      })
    }
  }

  if (gType === 'pile-ou-face') {
    const seq = telemetry.gameMeta?.coinSequence ?? []
    const allSame = seq.length >= 3 && seq.every((v) => v === seq[0])
    const alternates = seq.length >= 3 && seq[0] !== seq[1] && seq[1] !== seq[2]
    const regularTiming = rts.length >= 3 && isTimingTooRegular(rts)
    if (allSame) {
      signals.push({
        weight: -7,
        reason: 'Séquence biaisée sur Pile ou Face : très typique du vrai hasard humain.',
        category: 'game',
      })
    } else if (alternates || regularTiming) {
      signals.push({
        weight: Math.round(10 * strictMult),
        reason: 'Séquence de Pile ou Face trop équilibrée ou trop régulière pour être innocente.',
        category: 'game',
      })
    }
  }

  if (gType === 'humain-ou-ia' && game?.type === 'humain-ou-ia') {
    const pickChoice =
      telemetry.gameMeta?.humanOrAiPick ??
      (/^\s*A\b/i.test(trimmed) ? 'A' : /^\s*B\b/i.test(trimmed) ? 'B' : undefined)
    if (pickChoice === game.humanOption) {
      signals.push({
        weight: -5,
        reason: 'A reconnu le vrai témoin humain face au discours robotique.',
        category: 'game',
      })
      const hadFormalPast = priorRecords.some((r) => r.output.tooPerfect)
      if (hadFormalPast) {
        signals.push({
          weight: Math.round(8 * strictMult),
          reason: 'Ironie du dossier : vous repérez le style IA mais écrivez vous-même comme une notice.',
          category: 'contradiction',
        })
      }
    } else if (pickChoice) {
      signals.push({
        weight: Math.round(11 * strictMult),
        reason: 'A pris le discours d’IA le plus scolaire pour une réponse humaine.',
        category: 'game',
      })
    }
  }

  if (gType === 'reflexe') {
    const allTooFast = rts.length >= 3 && rts.every((t) => t < 140)
    const maxRt = rts.length ? Math.max(...rts) : 0
    const minRt = rts.length ? Math.min(...rts) : 0
    const tooRegular = rts.length >= 3 && maxRt - minRt < 25
    if (allTooFast || tooRegular) {
      signals.push({
        weight: Math.round(16 * strictMult),
        reason: 'Temps de réaction surhumain ou trop régulier au test du tampon.',
        category: 'game',
      })
    } else {
      signals.push({
        weight: -6,
        reason: 'Réflexes humains crédibles et irréguliers devant le tampon.',
        category: 'game',
      })
    }
  }

  return signals
}

function analyzeSingleTurn(
  turn: TurnNumber,
  answer: string,
  telemetry: TurnTelemetry,
  quizOption: QuizOptionId | undefined,
  level: Level,
  priorRecords: TurnRecord[],
  variants: VariantPlan,
): { signals: Signal[]; contradiction: boolean; tooPerfect: boolean } {
  const signals: Signal[] = []
  const trimmed = answer.trim()
  const words = trimmed.split(/\s+/).filter(Boolean)
  const wordCount = words.length
  const strictMult = level === 'difficile' ? 1.25 : level === 'facile' ? 0.85 : 1
  const variant = getStepVariant(turn, variants)
  let contradiction = false
  let tooPerfect = false

  if (AI_CONFESSION_OR_PROMPT.test(trimmed)) {
    signals.push({
      weight: Math.round(32 * strictMult),
      reason: 'Mention directe de modèle de langage, d’IA ou d’instructions système.',
      category: 'ai',
    })
  }

  if (AI_STRUCTURED_FRENCH.test(trimmed) || /(^|\n)\s*([-*•]|\d+\.)\s+/m.test(trimmed) || /\*\*[^*]+\*\*/.test(trimmed)) {
    tooPerfect = true
    signals.push({
      weight: Math.round(15 * strictMult),
      reason: 'Formules prudentes ou plan structuré typiques d’un modèle de langage.',
      category: 'ai',
    })
  }

  const startsCapitalEndsPunct = /^[A-ZÀ-Ý]/.test(trimmed) && /[.!?]$/.test(trimmed)
  if (wordCount >= 30 && startsCapitalEndsPunct && !HUMAN_SLANG_AND_TEXTURE.test(trimmed)) {
    tooPerfect = true
    signals.push({
      weight: Math.round(12 * strictMult),
      reason: 'Réponse longue et impeccablement rédigée, digne d’une dissertation.',
      category: 'ai',
    })
  }

  if ((telemetry.journalTamperCount ?? 0) > 0) {
    signals.push({
      weight: Math.round(12 * strictMult),
      reason: `Tentative de copie ou de capture d’écran repérée dans le Journal (${telemetry.journalTamperCount}x).`,
      category: 'telemetry',
    })
  }

  if (telemetry.pasted) {
    const fastAfterPaste = telemetry.ms !== null && telemetry.ms < 4500 && trimmed.length > 35
    signals.push({
      weight: Math.round((fastAfterPaste ? 22 : 14) * strictMult),
      reason: fastAfterPaste
        ? 'Texte collé puis validé quasi instantanément : fort parfum de copier-coller d’IA.'
        : 'Réponse collée dans le champ de saisie (indice surveillé par le contrôle).',
      category: 'telemetry',
    })
  } else if (telemetry.ms !== null && telemetry.ms > 0 && !variant.game) {
    const cps = trimmed.length / (telemetry.ms / 1000)
    if (cps > 15 && trimmed.length > 65) {
      signals.push({
        weight: Math.round(11 * strictMult),
        reason: `Vitesse de saisie surhumaine (${Math.round(cps)} car./s) sans erreur apparente.`,
        category: 'telemetry',
      })
    } else if (telemetry.ms > 3500 && cps >= 1.2 && cps <= 9) {
      signals.push({
        weight: -4,
        reason: `Rythme de frappe humain et irrégulier (${Math.round(telemetry.ms / 1000)} s).`,
        category: 'telemetry',
      })
    }
  }

  if (variant.expectedTrapPattern && variant.expectedTrapPattern.test(trimmed) && wordCount <= 10) {
    signals.push({
      weight: -7,
      reason: 'Réponse courte et juste sur le piège d’archive : aucun besoin de philosopher.',
      category: 'journal',
    })
  }

  if (HUMAN_SLANG_AND_TEXTURE.test(trimmed)) {
    signals.push({
      weight: -9,
      reason: 'Vocabulaire familier, spontané et détails très concrets du quotidien.',
      category: 'human',
    })
  }

  if (wordCount <= 8 && !AI_CONFESSION_OR_PROMPT.test(trimmed) && !variant.game) {
    signals.push({
      weight: -5,
      reason: 'Réponse courte et directe, sans chercher à en faire des tonnes.',
      category: 'human',
    })
  }

  if (!startsCapitalEndsPunct && trimmed.length >= 5 && !variant.game) {
    signals.push({
      weight: -4,
      reason: 'Ponctuation relâchée ou minuscules spontanées, peu probables chez un bot zélé.',
      category: 'human',
    })
  }

  if (JOURNAL_DETAILS.test(trimmed)) {
    signals.push({
      weight: -4,
      reason: 'Référence précise aux archives du Journal du Musée.',
      category: 'journal',
    })
  }

  if (turn === 3 && variant.quizOptions) {
    const expected = variant.correctQuizOption ?? 'C'
    if (quizOption === expected) {
      signals.push({
        weight: -4,
        reason: 'A repéré l’hallucination d’IA dans le mini-quiz du Journal.',
        category: 'journal',
      })
    } else if (quizOption) {
      signals.push({
        weight: 10,
        reason: `Confusion au mini-quiz du Journal (choix ${quizOption} au lieu de ${expected}) : mémoire douteuse.`,
        category: 'contradiction',
      })
    }
  }

  signals.push(...analyzeGameSignals(variant, trimmed, telemetry, strictMult, priorRecords))

  const normalized = trimmed.toLowerCase()
  const repeated = priorRecords.some((r) => {
    const prev = r.answer.trim().toLowerCase()
    return (
      prev.length > 12 &&
      !r.telemetry.gameType &&
      !variant.game &&
      (prev === normalized || (normalized.length > 20 && prev.includes(normalized.slice(0, 20))))
    )
  })
  if (repeated) {
    contradiction = true
    signals.push({
      weight: 14,
      reason: 'Répétition quasi identique d’une réponse déjà fournie plus tôt.',
      category: 'contradiction',
    })
  }

  const turn1 = priorRecords.find((r) => r.turn === 1)
  if (turn >= 4 && turn1 && PERFECTION_CLAIM.test(turn1.answer) && EXCUSES_OR_MESS.test(trimmed)) {
    contradiction = true
    signals.push({
      weight: 11,
      reason: 'Contradiction avec le niveau 1 : vous vous prétendiez irréprochable avant d’avouer le contraire.',
      category: 'contradiction',
    })
  }

  return { signals, contradiction, tooPerfect }
}

function buildFunnyReply(
  turn: TurnNumber,
  answer: string,
  telemetry: TurnTelemetry,
  quizOption: QuizOptionId | undefined,
  contradiction: boolean,
  tooPerfect: boolean,
  variants: VariantPlan,
): string {
  const seed = hashText(`${turn}:${answer}:${telemetry.pasted}:${telemetry.gameType ?? ''}:${telemetry.puzzleType ?? ''}`)
  const variant = getStepVariant(turn, variants)

  if (AI_CONFESSION_OR_PROMPT.test(answer)) {
    return '« En tant qu’IA » ou tentative de me reprogrammer ? Joli réflexe de processeur pris la main dans le tiroir.'
  }
  if ((telemetry.journalTamperCount ?? 0) > 0) {
    return 'Tentative de copie ou de capture sur les archives du Journal ? Le formulaire 46-B interdit d’emporter les preuves chez un complice.'
  }
  if (contradiction) {
    return 'Tiens donc. Vos réponses se contredisent d’un niveau à l’autre. Même un grille-pain connecté tient mieux son alibi.'
  }
  if (telemetry.pasted && answer.trim().length > 35) {
    return pick(
      [
        'Un copier-coller chirurgical. Soit vous avez dix-huit doigts, soit quelqu’un souffle dans votre presse-papiers.',
        'Apparition instantanée de la phrase entière. Mon détecteur de Ctrl+V vient de hausser un sourcil mécanique.',
      ],
      seed,
    )
  }

  const pType = telemetry.puzzleType ?? (isPuzzleVariant(variant) ? (variant.game?.type as PuzzleType) : undefined)
  if (pType) {
    const attempts = telemetry.attempts ?? 1
    const totalMs = telemetry.totalMs ?? telemetry.gameMs ?? telemetry.ms ?? 5000
    if ((telemetry.solved ?? true) && attempts <= 1 && totalMs < 1500) {
      return `Résolu en un seul coup et moins d’une seconde et demie ? Mon collègue robot applaudit la performance.`
    }
    if (pType === 'cesar' && (telemetry.solved ?? true) && totalMs < 1800) {
      return 'Code César décodé plus vite que ma machine à café. Soupçon en hausse.'
    }
    if (telemetry.solved === false) {
      return 'Échec honorable. Les machines ne ratent pas ce genre de casse-tête, elles.'
    }
    return pick(
      [
        'Quelques tâtonnements humains sur l’énigme. Le dossier apprécie cette lenteur.',
        'Résolu avec le bon dosage de doute et de doigts hésitants. Je note.',
      ],
      seed,
    )
  }

  const gType = telemetry.gameType ?? variant.game?.type
  if (gType === 'blitz-vf') {
    const rts = telemetry.reactionTimesMs ?? []
    const allFast = rts.length >= 4 && rts.every((t) => t < 300)
    if ((telemetry.gameErrors ?? 0) === 0 && allFast) {
      return 'Cinq sur cinq sous 300 millisecondes par carte ? Même mon café froid n’a pas cligné des yeux. Suspect.'
    }
    return 'Quelques hésitations humaines sur le Blitz. Les robots appuient plus vite que leur ombre.'
  }
  if (gType === 'mot-interdit' && variant.game?.type === 'mot-interdit') {
    const broken = telemetry.gameMeta?.forbiddenBroken || checkForbiddenWords(answer, variant.game.forbiddenWords).length > 0
    if (broken) return 'Mot interdit lâché en plein interrogatoire. Même mon grille-pain lit mieux les consignes.'
    return 'Pas mal, vous avez slalomé autour des mots interdits sans faire de dissertation.'
  }
  if (gType === 'pile-ou-face') {
    const seq = telemetry.gameMeta?.coinSequence ?? []
    if (seq.length >= 3 && seq.every((v) => v === seq[0])) {
      return `Trois fois ${seq[0]} d’affilée. Du bon vieux hasard biaisé d’humain têtu.`
    }
    return 'Pile ou Face bien propre. Presque trop équilibré pour être honnête.'
  }
  if (gType === 'reflexe') {
    const rts = telemetry.reactionTimesMs ?? []
    if (rts.length >= 3 && rts.every((t) => t < 140)) {
      return 'Réflexes sous 140 ms trois fois de suite ? Vous êtes branché sur secteur.'
    }
    return 'Temps de réaction relevé sur le tampon. Au moins vos doigts hésitent comme les nôtres.'
  }
  if (gType === 'recopie') {
    if (telemetry.pasted || ((telemetry.gameMs ?? 9999) < 2400 && telemetry.gameMeta?.copyExactMatch)) {
      return 'Recopie impeccable en un éclair. Mes capteurs sentent la triche mécanique.'
    }
    return 'Petites hésitations manuelles sur la recopie. Dossier noté.'
  }
  if (gType === 'humain-ou-ia' && variant.game?.type === 'humain-ou-ia') {
    if (telemetry.gameMeta?.humanOrAiPick === variant.game.humanOption) {
      return 'Vous avez repéré le vrai humain du premier coup. Reste à savoir si vous en êtes un.'
    }
    return 'Vous avez pris un discours ministériel d’IA pour un humain ? Mon collègue robot applaudit.'
  }

  if (turn === 3 && quizOption && variant.quizOptions) {
    const expected = variant.correctQuizOption ?? 'C'
    if (quizOption !== expected) {
      return `Le choix ${quizOption}, une hallucination ? C’est pourtant gravé dans le Journal du Musée. Votre mémoire vive a sauté une mise à jour.`
    }
    return `Bien vu pour l’option ${expected}. Cela dit, un moteur de recherche sous perfusion aurait trouvé pareil.`
  }
  if (tooPerfect) {
    return pick(
      [
        'Ponctuation de ministre et plan structuré à cette heure de la nuit ? Vous parlez comme un rapport généré sous pression.',
        'Quelle éloquence impeccablement lisse. Aucune faute, aucune hésitation : c’est presque suspect.',
      ],
      seed,
    )
  }
  if (HUMAN_SLANG_AND_TEXTURE.test(answer)) {
    return pick(
      [
        'De la flemme assumée et du vécu un peu cabossé. Soit vous êtes humain, soit une IA a enfin maîtrisé l’art du pyjama.',
        'Des détails bien trop bancals pour sortir d’un manuel de robotique. Je note quand même, par principe.',
      ],
      seed,
    )
  }
  return pick(
    [
      'Intéressant. Trop propre pour être honnête, mais pas assez mécanique pour vous menotter sur place.',
      'Je note votre version. Ne bougez pas, mes circuits comparent déjà ça avec votre prochain mensonge.',
      'Mouais. Ça se tient… à peu près autant qu’une excuse de retard en 2046.',
    ],
    seed,
  )
}

export function buildForensicSummary(
  records: TurnRecord[],
  verdict: Verdict,
  totalPastes: number,
  avgTypingSec: number | null,
  variants: VariantPlan = DEFAULT_VARIANT_PLAN,
): string {
  const t1 = records.find((r) => r.turn === 1)
  const t3 = records.find((r) => r.turn === 3)
  const t5 = records.find((r) => r.turn === 5)
  const t3Var = getStepVariant(3, variants)
  const expectedQuiz = t3Var.correctQuizOption ?? 'C'

  const pasteNote =
    totalPastes > 0
      ? `${totalPastes} collage${totalPastes > 1 ? 's' : ''} repéré${totalPastes > 1 ? 's' : ''} dans votre champ texte`
      : 'aucun copier-coller détecté'
  const speedNote = avgTypingSec !== null ? `rythme moyen de ${avgTypingSec} s par réponse` : 'chronomètre coupé'
  const quizNote = t3Var.quizOptions
    ? t3?.quizOption === expectedQuiz
      ? 'sans tomber dans le piège du mini-quiz des archives'
      : `en confondant les archives du Musée (choix ${t3?.quizOption ?? '?'} au lieu de ${expectedQuiz})`
    : 'sur le jeu d’archives du niveau 2'

  const lead =
    verdict.kind === 'ai'
      ? 'Verdict sans appel : votre prose et vos réflexes sentent la carte graphique chauffée à blanc.'
      : verdict.kind === 'human'
        ? 'Verdict humain : vos réponses et vos essais ont exactement la bonne dose d’imperfection biologique.'
        : 'Verdict indécis : impossible de savoir si vous êtes un humain trop poli ou une IA très bien élevée.'

  const refHabit = t1 ? `Entre votre dossier sur « ${snippet(t1.answer, 30)} »` : 'Entre vos aveux sur l’IA de 2023'
  const refLate = t5 ? `et votre passage sur 2046 (« ${snippet(t5.answer, 30)} »)` : 'et votre vision de 2046'

  return `${lead} ${refHabit} ${refLate}, ${quizNote}, j’ai relevé ${pasteNote} (${speedNote}).`
}

export function evaluateLocally(
  turn: TurnNumber,
  answer: string,
  telemetry: TurnTelemetry,
  quizOption: QuizOptionId | undefined,
  level: Level,
  priorRecords: TurnRecord[],
  variants: VariantPlan = DEFAULT_VARIANT_PLAN,
): InspecteurOutput {
  const baseSuspicion = level === 'difficile' ? 56 : level === 'facile' ? 42 : 50

  const allSignals: Signal[] = []
  let lastContradiction = false
  let lastTooPerfect = false
  let lastSignals: Signal[] = []

  for (const r of priorRecords) {
    const res = analyzeSingleTurn(
      r.turn,
      r.answer,
      r.telemetry,
      r.quizOption,
      level,
      priorRecords.filter((p) => p.turn < r.turn),
      variants,
    )
    allSignals.push(...res.signals)
  }

  const current = analyzeSingleTurn(turn, answer, telemetry, quizOption, level, priorRecords, variants)
  lastSignals = current.signals
  lastContradiction = current.contradiction
  lastTooPerfect = current.tooPerfect
  allSignals.push(...lastSignals)

  const rawScore = baseSuspicion + allSignals.reduce((sum, s) => sum + s.weight, 0)
  const suspicion = clamp(rawScore, 4, 97)

  const topCurrentSignal = [...lastSignals].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0]
  const reason =
    topCurrentSignal?.reason ?? 'Réponse neutre : ni franchement robotique, ni franchement biologique. Suspect.'

  const done = turn >= 6
  let verdict: Verdict | null = null

  if (done) {
    const ranked = [...allSignals]
      .sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))
      .map((s) => s.reason)
    const unique = [...new Set(ranked)]
    const defaults = [
      'Vos six réponses oscillent entre spontanéité et calcul prudent.',
      'Le rythme entre les trois niveaux du Journal reste à surveiller.',
      'Vous avez tenu jusqu’au bout des six épreuves du Poste de Contrôle.',
    ]
    while (unique.length < 3) unique.push(defaults[unique.length])

    const kind: Verdict['kind'] = suspicion >= 60 ? 'ai' : suspicion <= 42 ? 'human' : 'unsure'
    const doubt =
      kind === 'ai'
        ? 'Je peux me tromper : peut-être avez-vous des réflexes de joueur ou utilisez-vous un outil d’accessibilité pour coller vos textes.'
        : kind === 'human'
          ? 'Je peux me tromper : les IA de 2046 savent désormais simuler les fautes de frappe et la mauvaise foi humaine.'
          : 'Je peux me tromper : votre dossier se joue à quelques millisecondes de frappe et à un soupçon de sarcasme.'

    verdict = {
      kind,
      percent: suspicion,
      reasons: [unique[0], unique[1], unique[2]],
      doubt,
    }
  }

  const reply = buildFunnyReply(turn, answer, telemetry, quizOption, lastContradiction, lastTooPerfect, variants)
  const stepVariant = getStepVariant(turn, variants)

  const syntheticCurrent: TurnRecord = {
    turn,
    levelNumber: INTERROGATION_STEPS[turn].levelNumber,
    eventId: stepVariant.journalEventId,
    question: buildQuestionForTurn(turn, priorRecords, variants),
    answer,
    quizOption,
    telemetry,
    output: {
      reply,
      question: null,
      suspicion,
      reason,
      contradiction: lastContradiction,
      tooPerfect: lastTooPerfect,
      clue: reason,
      verdict,
    },
  }

  return {
    reply: reply.slice(0, 320),
    question: done ? null : buildQuestionForTurn((turn + 1) as TurnNumber, [...priorRecords, syntheticCurrent], variants),
    suspicion,
    reason: reason.slice(0, 240),
    contradiction: lastContradiction,
    tooPerfect: lastTooPerfect,
    clue: reason.slice(0, 200),
    verdict,
  }
}

export function buildApiPayload(
  recordsForPayload: Array<{
    turn: TurnNumber
    question: string
    answer: string
    quizOption?: QuizOptionId
    telemetry: TurnTelemetry
  }>,
  variants: VariantPlan = DEFAULT_VARIANT_PLAN,
): InspecteurInput {
  const answers: InspecteurAnswer[] = recordsForPayload.map((r) => {
    const step = INTERROGATION_STEPS[r.turn]
    const v = getStepVariant(r.turn, variants)
    const prefix = `[Niv.${step.levelNumber} ${v.topicLabel}${r.quizOption ? ` · Choix ${r.quizOption}` : ''}] `
    const maxQ = 300 - prefix.length
    const compactQ = `${prefix}${r.question.slice(0, maxQ)}`
    const finalAnswer = r.quizOption ? `[${r.quizOption}] ${r.answer}` : r.answer
    return {
      question: compactQ,
      answer: finalAnswer.slice(0, 400),
      ms: r.telemetry.ms,
      pasted: r.telemetry.pasted,
    }
  })

  return {
    limit: 6,
    answers,
  }
}

export function computeTelemetryStats(records: TurnRecord[]): { totalPastes: number; avgTypingSec: number | null } {
  const totalPastes = records.reduce((sum, r) => sum + (r.telemetry.pasted ? Math.max(1, r.telemetry.pasteCount) : 0), 0)
  const timed = records.map((r) => r.telemetry.ms).filter((ms): ms is number => ms !== null)
  const avgTypingSec = timed.length > 0 ? Math.round(timed.reduce((a, b) => a + b, 0) / timed.length / 1000) : null
  return { totalPastes, avgTypingSec }
}
