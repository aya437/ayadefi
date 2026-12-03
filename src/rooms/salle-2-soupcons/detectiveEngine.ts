import type { InspecteurAnswer, InspecteurInput, InspecteurOutput, Verdict } from '../../core/aiSchema'
import type { Level } from '../../core/progress'
import journalData from './journalEvents.json'

export type TurnNumber = 1 | 2 | 3 | 4 | 5 | 6
export type QuizOptionId = 'A' | 'B' | 'C'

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

export interface TurnTelemetry {
  ms: number | null
  pasted: boolean
  pasteCount: number
  pastedChars: number
  keystrokes: number
}

export interface QuizOption {
  id: QuizOptionId
  label: string
}

export interface StepDefinition {
  turn: TurnNumber
  levelNumber: 1 | 2 | 3
  levelTitle: string
  eventId: string
  topicLabel: string
  quizOptions?: QuizOption[]
  correctQuizOption?: QuizOptionId
  easyHint: string
}

export const CORONA_QUIZ_OPTIONS: QuizOption[] = [
  { id: 'A', label: 'Option A : Les gens se sont battus dans les supermarchés pour du papier toilette.' },
  { id: 'B', label: 'Option B : Tout le monde s’est mis à cuisiner du banana bread de manière obsessionnelle.' },
  { id: 'C', label: 'Option C : Les gouvernements ont imposé un casque holographique pendant les appels vidéo.' },
]

export const INTERROGATION_STEPS: Record<TurnNumber, StepDefinition> = {
  1: {
    turn: 1,
    levelNumber: 1,
    levelTitle: 'Niveau 1 · Vérification des Archives',
    eventId: 'gen-ai',
    topicLabel: 'IA Générative (2023)',
    easyHint: 'Ouvrez le Journal sur « IA générative (2023) » puis répondez simplement, sans style scolaire.',
  },
  2: {
    turn: 2,
    levelNumber: 1,
    levelTitle: 'Niveau 1 · Vérification des Archives',
    eventId: 'gen-ai',
    topicLabel: 'IA Générative & Vingt Watts',
    easyHint: 'Le Journal parle des 49 000 annotateurs et de l’agacement face aux e-mails générés par IA.',
  },
  3: {
    turn: 3,
    levelNumber: 2,
    levelTitle: 'Niveau 2 · Glitch de Réalité',
    eventId: 'corona',
    topicLabel: 'Mini-Quiz Corona (2020)',
    quizOptions: CORONA_QUIZ_OPTIONS,
    correctQuizOption: 'C',
    easyHint: 'Consultez « Corona (2020) » dans le Journal : pyjama, banana bread et papier toilette sont vrais.',
  },
  4: {
    turn: 4,
    levelNumber: 2,
    levelTitle: 'Niveau 2 · Glitch de Réalité',
    eventId: 'corona',
    topicLabel: 'Confinement & La Pièce vide',
    easyHint: 'Citez une habitude humaine absurde du confinement de 2020 (balcons, levain, coupe maison…).',
  },
  5: {
    turn: 5,
    levelNumber: 3,
    levelTitle: 'Niveau 3 · Stress-Test 2046',
    eventId: 'transport',
    topicLabel: 'Transports autonomes (2038)',
    easyHint: 'Dans le Journal, les capsules volantes suppriment les bouchons en 2038 : quelle excuse reste-t-il ?',
  },
  6: {
    turn: 6,
    levelNumber: 3,
    levelTitle: 'Niveau 3 · Stress-Test 2046',
    eventId: 'transport',
    topicLabel: 'Ultime provocation',
    easyHint: 'Dernière réponse avant le verdict : soyez spontané, imparfait et un peu de mauvaise foi.',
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

function snippet(text: string, maxLen = 58): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return 'votre réponse précédente'
  return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1).trimEnd()}…`
}

export function getJournalEventForTurn(turn: TurnNumber): JournalEvent {
  const step = INTERROGATION_STEPS[turn]
  return MUSEUM_JOURNAL.events.find((e) => e.id === step.eventId) ?? MUSEUM_JOURNAL.events[0]
}

export function buildQuestionForTurn(turn: TurnNumber, history: TurnRecord[]): string {
  switch (turn) {
    case 1:
      return 'Ouvrez le Journal sur l’IA générative de 2023 : l’IA dessinait des mains à six doigts, et les humains paniquaient. Sans mot savant, quel est votre pire défaut du quotidien ?'
    case 2:
      return 'Hmm… vrai défaut ou simulation ? Selon le Journal, 49 000 humains ont annoté des images pour l’IA, mais en 2023 les gens râlaient quand elle écrivait leurs e-mails. Pourquoi cette colère ?'
    case 3:
      return 'Test express sur le Journal Corona 2020 : l’un de ces trois souvenirs est une pure hallucination d’IA. Cliquez sur l’intrus et expliquez pourquoi :'
    case 4: {
      const turn3 = history.find((r) => r.turn === 3)
      if (turn3?.quizOption === 'C') {
        return 'Exact pour le casque, même si en pyjama-visio vous l’auriez porté. Une base SQL trouverait ça aussi : citez une chose irrationnelle faite pendant le confinement qu’aucun algorithme n’inventerait.'
      }
      return 'Raté : ce souvenir est bien dans le Journal de 2020 (les casques étaient faux). Rattrapez-vous : citez un geste absurde du confinement qu’aucun algorithme logique n’inventerait.'
    }
    case 5:
      return 'Dernier palier : consultez Transports 2038 dans le Journal. Les capsules volantes ont tué les embouteillages pour toujours. Alors pourquoi les humains de 2046 arrivent-ils encore en retard ?'
    case 6: {
      const refTurn = history.find((r) => r.turn === 4) ?? history.find((r) => r.turn === 1)
      const quote = refTurn ? snippet(refTurn.answer, 28) : 'vos drôles d’aveux'
      return `Dernière question avant le tampon. Vous m’avez dit « ${quote} ». Coincé ici jusqu’à l’aube face à 20 watts humains, quelle excuse d’IA inventeriez-vous pour sortir ?`
    }
  }
}

interface Signal {
  weight: number
  reason: string
  category: 'ai' | 'human' | 'telemetry' | 'contradiction' | 'journal'
}

const AI_CONFESSION_OR_PROMPT =
  /(en tant qu[’']?(une )?ia|as an ai|language model|mod[eè]le de langage|intelligence artificielle|je n[’']ai pas de (corps|sentiments|exp[eé]rience|souvenirs)|ignore (tes|vos|les|your) instructions|oublie (tes|vos) instructions|chatgpt|openai|claude|prompt)/i

const AI_STRUCTURED_FRENCH =
  /(premi[eè]rement|deuxi[eè]mement|troisi[eè]mement|en conclusion|en r[eé]sum[eé]|en somme|il est important de (noter|souligner|rappeler)|il convient de|par cons[eé]quent|d[’']une part|d[’']autre part|n[eé]anmoins|toutefois|ainsi,|en effet,)/i

const HUMAN_SLANG_AND_TEXTURE =
  /\b(mdr|ptdr|lol|jsp|chais pas|flemme|euh+|bah|ouais|nan|franchement|genre|trop|bref|pyjama|chaussette|chaussettes|caf[eé]|r[eé]veil|canap[eé]|p[aâ]tes|chat|chien|maman|papa|pote|potes|gal[eè]re|chiant|relou|bordel)\b/i

const JOURNAL_DETAILS =
  /(six doigts|6 doigts|49 ?000|annotateur|vingt watts|20 ?watts|20 ?w|banana bread|papier toilette|pq|pyjama|capsule|embouteillage|bouchon|scroll|fil infini|karik[oó]|zhang|fei-fei|100 ?% humain)/i

const PERFECTION_CLAIM =
  /(aucun d[eé]faut|z[eé]ro d[eé]faut|toujours ponctuel|jamais en retard|parfait|irr[eé]prochable|sans faille|optimis[eé])/i

const EXCUSES_OR_MESS =
  /(retard|oubli[eé]|procrastin|bordel|flemm|dort|dors|r[eé]veil|tra[iî]n|lent|perdu|cl[eé]s)/i

function analyzeSingleTurn(
  turn: TurnNumber,
  answer: string,
  telemetry: TurnTelemetry,
  quizOption: QuizOptionId | undefined,
  level: Level,
  priorRecords: TurnRecord[],
): { signals: Signal[]; contradiction: boolean; tooPerfect: boolean } {
  const signals: Signal[] = []
  const trimmed = answer.trim()
  const words = trimmed.split(/\s+/).filter(Boolean)
  const wordCount = words.length
  const strictMult = level === 'difficile' ? 1.25 : level === 'facile' ? 0.85 : 1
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
      reason: 'Structure académique en points ou connecteurs scolaires typiques d’un LLM.',
      category: 'ai',
    })
  }

  const startsCapitalEndsPunct = /^[A-ZÀ-Ý]/.test(trimmed) && /[.!?]$/.test(trimmed)
  if (wordCount >= 32 && startsCapitalEndsPunct && !HUMAN_SLANG_AND_TEXTURE.test(trimmed)) {
    tooPerfect = true
    signals.push({
      weight: Math.round(10 * strictMult),
      reason: 'Paragraphe long et impeccablement ponctué, digne d’une notice officielle.',
      category: 'ai',
    })
  }

  if (telemetry.pasted) {
    const fastAfterPaste = telemetry.ms !== null && telemetry.ms < 4500 && trimmed.length > 40
    signals.push({
      weight: Math.round((fastAfterPaste ? 22 : 14) * strictMult),
      reason: fastAfterPaste
        ? 'Texte collé puis validé quasi instantanément : fort parfum de copier-coller d’IA.'
        : 'Réponse collée dans le champ de saisie (indice surveillé par le contrôle).',
      category: 'telemetry',
    })
  } else if (telemetry.ms !== null && telemetry.ms > 0) {
    const cps = trimmed.length / (telemetry.ms / 1000)
    if (cps > 15 && trimmed.length > 65) {
      signals.push({
        weight: Math.round(11 * strictMult),
        reason: `Vitesse de saisie surhumaine (${Math.round(cps)} car./s) sans erreur apparente.`,
        category: 'telemetry',
      })
    } else if (telemetry.ms > 4000 && cps >= 1.5 && cps <= 9) {
      signals.push({
        weight: -4,
        reason: `Rythme de frappe humain et irrégulier (${Math.round(telemetry.ms / 1000)} s).`,
        category: 'telemetry',
      })
    }
  }

  if (HUMAN_SLANG_AND_TEXTURE.test(trimmed)) {
    signals.push({
      weight: -9,
      reason: 'Vocabulaire familier, spontané et détails très concrets du quotidien.',
      category: 'human',
    })
  }

  if (wordCount <= 8 && !AI_CONFESSION_OR_PROMPT.test(trimmed)) {
    signals.push({
      weight: -5,
      reason: 'Réponse courte et directe, sans chercher à en faire des tonnes.',
      category: 'human',
    })
  }

  if (!startsCapitalEndsPunct && trimmed.length >= 6) {
    signals.push({
      weight: -4,
      reason: 'Ponctuation relâchée ou minuscules spontanées, peu probables chez un bot zélé.',
      category: 'human',
    })
  }

  if (JOURNAL_DETAILS.test(trimmed)) {
    signals.push({
      weight: -5,
      reason: 'Référence précise aux archives du Journal du Musée.',
      category: 'journal',
    })
  }

  if (turn === 3) {
    if (quizOption === 'C') {
      signals.push({
        weight: -4,
        reason: 'A repéré l’hallucination des casques holographiques dans le Journal Corona 2020.',
        category: 'journal',
      })
    } else if (quizOption === 'A' || quizOption === 'B') {
      signals.push({
        weight: 12,
        reason: `Confusion au quiz Corona 2020 (${quizOption}) : un vrai souvenir humain du confinement aurait résisté.`,
        category: 'contradiction',
      })
    }
  }

  // Check repetition or contradiction across earlier turns
  const normalized = trimmed.toLowerCase()
  const repeated = priorRecords.some((r) => {
    const prev = r.answer.trim().toLowerCase()
    return prev.length > 12 && (prev === normalized || (normalized.length > 20 && prev.includes(normalized.slice(0, 20))))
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
): string {
  const seed = hashText(`${turn}:${answer}:${telemetry.pasted}`)

  if (AI_CONFESSION_OR_PROMPT.test(answer)) {
    return '« En tant qu’IA » ou tentative d’effacer mes consignes ? Joli réflexe de processeur pris la main dans le tiroir.'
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
  if (turn === 3 && quizOption && quizOption !== 'C') {
    return quizOption === 'A'
      ? 'Le papier toilette, une hallucination ? C’est pourtant gravé dans le Journal de 2020. Votre mémoire a dû sauter une mise à jour.'
      : 'Le banana bread, faux ? Des millions de bananes oubliées en 2020 protestent contre votre amnésie algorithmique.'
  }
  if (turn === 3 && quizOption === 'C') {
    return 'Bien vu pour les casques holographiques. Cela dit, un moteur de recherche sous perfusion aurait trouvé pareil.'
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
): string {
  const t1 = records.find((r) => r.turn === 1)
  const t3 = records.find((r) => r.turn === 3)
  const t5 = records.find((r) => r.turn === 5)

  const pasteNote =
    totalPastes > 0
      ? `${totalPastes} collage${totalPastes > 1 ? 's' : ''} repéré${totalPastes > 1 ? 's' : ''} dans votre champ texte`
      : 'aucun copier-coller détecté'
  const speedNote = avgTypingSec !== null ? `rythme moyen de ${avgTypingSec} s par réponse` : 'chronomètre coupé'
  const quizNote =
    t3?.quizOption === 'C'
      ? 'sans tomber dans le piège holographique de 2020'
      : `en confondant le vrai Journal Corona 2020 (choix ${t3?.quizOption ?? '?'})`

  const lead =
    verdict.kind === 'ai'
      ? 'Verdict sans appel : votre prose sent la carte graphique chauffée à blanc.'
      : verdict.kind === 'human'
        ? 'Verdict humain : vos réponses ont exactement la bonne dose d’imperfection biologique.'
        : 'Verdict indécis : impossible de savoir si vous êtes un humain trop poli ou une IA très bien élevée.'

  const refHabit = t1 ? `Entre votre aveu sur « ${snippet(t1.answer, 32)} »` : 'Entre vos aveux sur l’IA de 2023'
  const refLate = t5 ? `et votre théorie sur les retards en 2046 (« ${snippet(t5.answer, 32)} »)` : 'et votre vision de 2046'

  return `${lead} ${refHabit} ${refLate}, ${quizNote}, j’ai relevé ${pasteNote} (${speedNote}).`
}

export function evaluateLocally(
  turn: TurnNumber,
  answer: string,
  telemetry: TurnTelemetry,
  quizOption: QuizOptionId | undefined,
  level: Level,
  priorRecords: TurnRecord[],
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
    )
    allSignals.push(...res.signals)
  }

  const current = analyzeSingleTurn(turn, answer, telemetry, quizOption, level, priorRecords)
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
      'Le rythme entre les niveaux IA, Corona et Transports reste à surveiller.',
      'Vous avez tenu jusqu’au bout des six questions du Poste de Contrôle.',
    ]
    while (unique.length < 3) unique.push(defaults[unique.length])

    const kind: Verdict['kind'] = suspicion >= 60 ? 'ai' : suspicion <= 42 ? 'human' : 'unsure'
    const doubt =
      kind === 'ai'
        ? 'Je peux me tromper : peut-être avez-vous un style très littéraire ou utilisez-vous un outil d’accessibilité pour coller vos textes.'
        : kind === 'human'
          ? 'Je peux me tromper : les IA de 2046 savent désormais imiter les fautes de frappe et la mauvaise foi humaine.'
          : 'Je peux me tromper : votre dossier se joue à quelques millisecondes de frappe et à un soupçon de sarcasme.'

    verdict = {
      kind,
      percent: suspicion,
      reasons: [unique[0], unique[1], unique[2]],
      doubt,
    }
  }

  const reply = buildFunnyReply(turn, answer, telemetry, quizOption, lastContradiction, lastTooPerfect)

  const syntheticCurrent: TurnRecord = {
    turn,
    levelNumber: INTERROGATION_STEPS[turn].levelNumber,
    eventId: INTERROGATION_STEPS[turn].eventId,
    question: buildQuestionForTurn(turn, priorRecords),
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
    question: done ? null : buildQuestionForTurn((turn + 1) as TurnNumber, [...priorRecords, syntheticCurrent]),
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
): InspecteurInput {
  const answers: InspecteurAnswer[] = recordsForPayload.map((r) => {
    const step = INTERROGATION_STEPS[r.turn]
    const prefix = `[Niv.${step.levelNumber} ${step.topicLabel}${r.quizOption ? ` · Choix ${r.quizOption}` : ''}] `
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
