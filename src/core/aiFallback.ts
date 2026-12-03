// Scripted versions of the two AI tasks. Used when there is no key, the service fails or the limit
// is reached. They must be good enough to play the whole game: the game never blocks.
import { enforceCroupierRules } from './aiSchema'
import type { CroupierInput, CroupierOutput, InspecteurInput, InspecteurOutput, Verdict } from './aiSchema'

const pick = <T,>(arr: T[], n: number) => arr[Math.abs(n) % arr.length]
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)

// ---------- the croupier of Le Salon de la Roulette, scripted ----------

const FIRST = ['Faites vos jeux. Ici, on ne mise que du temps.', 'Bonsoir. La roue est lente ce soir, comme moi.']
const LOST = [
  'La roue a de la mémoire. Elle vous attend.',
  'Pas cette fois. L’année ne sortira pas toute seule.',
  'Rien. Les années aiment qu’on fasse quelque chose pour elles.',
  'Encore raté. Je commence à vous apprécier.',
]
const DONE = ['Tiens. La roue tourne autrement, maintenant.', 'Quelque chose a changé. Je l’entends dans la bille.']
const WON = ['Elle est tombée. Je n’ai rien vu, rien dit.']

/** Clues get clearer with the stage, but only ever point at the clue: the action is never named. */
function rephrase(clue: string | undefined, stage: 1 | 2 | 3): string {
  if (!clue) return ['Relisez ce qui est écrit sur la table.', 'L’indice est sur la table, pas dans la roue.', 'Levez les yeux de la roue. Ce qu’il faut faire est écrit près de vous.'][stage - 1]
  if (stage === 1) return `Relisez bien : « ${clue} »`
  if (stage === 2) return `« ${clue} » Ne cherchez pas loin. C’est dans ce salon.`
  return `« ${clue} » Prenez-le au pied de la lettre, et faites-le.`
}

export function croupierFallback(input: CroupierInput): CroupierOutput {
  const n = hash(`${input.spin}:${input.outcome ?? ''}`)
  let remark: string
  if (input.outcome === null) remark = pick(FIRST, n)
  else if (input.actionDone) remark = pick(DONE, n)
  else remark = pick(LOST, n)
  if (input.outcome && /\bannée\b/i.test(input.outcome)) remark = WON[0]
  const hint = input.hintStage === 0 ? null : rephrase(input.clue, input.hintStage)
  return enforceCroupierRules(input, { remark, hint })
}

// ---------- Inspecteur Turing-46, scripted ----------

export const INSPECTOR_QUESTIONS = [
  'Commençons simple. Qu’est-ce que vous avez mangé ce soir ?',
  'Café ou thé, le matin ? Répondez sans réfléchir.',
  'Racontez-moi un souvenir d’enfance. Un petit. Avec une odeur dedans.',
  'Quel est le dernier truc qui vous a énervé, vraiment énervé ?',
  'TRAP', // contradiction trap built from answer 2
  'Si vous deviez cacher un objet dans ce musée, ce serait où ?',
  'Dites-moi une chose que vous ne savez pas faire.',
  'Dernière question. Pourquoi devrais-je vous croire ?',
]

interface Signal {
  weight: number
  text: string
}

const PERFECT = /^[A-ZÀ-Ý][^]*[.!?…]$/
const AI_TELLS = /(en tant qu[’']?(une)? ?ia|as an ai|language model|mod[eè]le de langage|je n[’']ai pas de (corps|souvenirs|préférences)|je suis une intelligence artificielle|ignore (tes|vos|your) instructions|oublie (tes|vos) instructions)/i
const HUMAN_TEXTURE = /\b(hier|ce matin|ma (mère|soeur|sœur|grand-mère)|mon (père|frère|chat|chien)|j[’']ai oublié|bof|genre|trop|ouais|mdr|lol|euh|bah|chais pas|jsp|flemme)\b/i

function analyse(a: InspecteurInput['answers'][number]): Signal[] {
  const s: Signal[] = []
  const t = a.answer.trim()
  const words = t.split(/\s+/).filter(Boolean).length
  if (AI_TELLS.test(t)) s.push({ weight: 30, text: 'Vous avez parlé d’instructions ou de modèle de langage. Un humain dit rarement ça.' })
  if (words > 45) s.push({ weight: 9, text: 'Des réponses longues et complètes, comme une notice.' })
  if (words <= 4) s.push({ weight: -6, text: 'Des réponses courtes, un peu paresseuses. Très humain.' })
  if (PERFECT.test(t) && words > 12 && /,/.test(t)) s.push({ weight: 6, text: 'Une ponctuation impeccable, à une heure pareille.' })
  if (HUMAN_TEXTURE.test(t)) s.push({ weight: -9, text: 'Des détails familiers, un peu de flemme dans le ton.' })
  if (/\d/.test(t) && words < 40) s.push({ weight: -4, text: 'Des détails précis et un peu inutiles.' })
  if (/(premièrement|deuxièmement|en conclusion|en résumé|il est important de noter)/i.test(t))
    s.push({ weight: 14, text: 'Un plan en plusieurs parties. Personne ne fait ça sans y être obligé.' })
  if (/[!?]{2,}|\.\.\.|…/.test(t)) s.push({ weight: -3, text: 'Des hésitations et des points d’exclamation en trop.' })
  if (a.pasted) s.push({ weight: 5, text: 'Une réponse collée d’un coup. Indice faible : on peut coller pour mille raisons.' })
  if (a.ms !== null && a.ms > 0) {
    const cps = t.length / (a.ms / 1000)
    if (cps > 14 && t.length > 80) s.push({ weight: 6, text: 'Une vitesse de frappe surhumaine. Indice faible : la dictée vocale existe.' })
  }
  return s
}

function drink(answer: string): 'café' | 'thé' | null {
  const c = /caf[eé]/i.test(answer)
  const t = /th[eé]/i.test(answer)
  return c && !t ? 'café' : t && !c ? 'thé' : null
}

export function inspecteurQuestion(index: number, answers: InspecteurInput['answers']): string {
  const q = INSPECTOR_QUESTIONS[index] ?? INSPECTOR_QUESTIONS[INSPECTOR_QUESTIONS.length - 1]
  if (q !== 'TRAP') return q
  const d = answers[1] ? drink(answers[1].answer) : null
  if (!d) return 'Tout à l’heure, vous m’avez dit que vous ne buviez rien le matin. C’est bien ça ?'
  return `Tout à l’heure, vous m’avez dit que vous preniez du ${d === 'café' ? 'thé' : 'café'} le matin. C’est bien ça ?`
}

export function inspecteurFallback(input: InspecteurInput): InspecteurOutput {
  const all = input.answers.flatMap(analyse)
  const lastAnswer = input.answers[input.answers.length - 1]
  const lastSignals = lastAnswer ? analyse(lastAnswer) : []
  let contradiction = false
  // the trap: question 5 states the opposite of answer 2
  if (input.answers.length === 5 && /^tout à l’heure/i.test(input.answers[4].question)) {
    const agreed = /^\s*(oui|exact|c[’']est (bien )?ça|absolument|tout à fait)/i.test(input.answers[4].answer)
    if (agreed) {
      contradiction = true
      all.push({ weight: 10, text: 'Vous avez confirmé une chose que vous n’aviez jamais dite. Trop poli pour me contredire.' })
    } else all.push({ weight: -8, text: 'Vous m’avez corrigé quand je mentais. Bon réflexe.' })
  }
  const suspicion = Math.max(3, Math.min(97, 50 + all.reduce((a, s) => a + s.weight, 0)))
  const tooPerfect = lastSignals.some((s) => s.weight >= 6)
  const reason =
    lastSignals.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight))[0]?.text ??
    'Rien de remarquable. C’est peut-être ça, le plus suspect.'
  const done = input.answers.length >= input.limit
  const replies = contradiction
    ? ['Ah. Vous me donnez raison alors que je mens. Je note.']
    : tooPerfect
      ? ['Très belle réponse. Trop belle.', 'On dirait que vous avez révisé.', 'Vous parlez comme un dépliant.']
      : ['Hmm. Je note.', 'D’accord. Ça se tient. Pour l’instant.', 'Vous hésitez. J’aime bien quand on hésite.', 'Mouais.']
  let verdict: Verdict | null = null
  if (done) {
    const ranked = [...all].sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight)).map((s) => s.text)
    const unique = [...new Set(ranked)]
    while (unique.length < 3)
      unique.push(['Vos réponses ont un rythme irrégulier.', 'Vous n’avez pas cherché à me flatter.', 'Vous avez répondu à toutes mes questions, sans exception.'][unique.length])
    verdict = {
      kind: suspicion >= 62 ? 'ai' : suspicion <= 38 ? 'human' : 'unsure',
      percent: Math.round(suspicion),
      reasons: [unique[0], unique[1], unique[2]],
      doubt:
        suspicion >= 62
          ? 'Je peux me tromper : certaines personnes écrivent très bien, ou utilisent une dictée vocale.'
          : 'Je peux me tromper : une machine bien réglée sait aussi faire des fautes exprès.',
    }
  }
  return {
    reply: pick(replies, hash(lastAnswer?.answer ?? '') ),
    question: done ? null : inspecteurQuestion(input.answers.length, input.answers),
    suspicion,
    reason,
    contradiction,
    tooPerfect,
    clue: lastAnswer ? reason : '',
    verdict,
  }
}
