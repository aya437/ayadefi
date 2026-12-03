// Le Veilleur: an invented glass beacon that watches a work and estimates its forgetting.
// One small seeded simulation for the whole site. This is a simulation and the interface says so.
import { seeded } from './quiz'

export interface Reading {
  day: number
  /** illuminance in lux; null = missing reading */
  lux: number | null
  /** relative humidity in % */
  rh: number
  /** temperature in °C */
  temp: number
}

export interface Visit {
  id: string
  day: number
}

export interface Dataset {
  readings: Reading[]
  visits: Visit[]
  days: number
}

export type AnomalyCase = 'manquante' | 'incoherente' | 'doublon'
export const CASES: AnomalyCase[] = ['manquante', 'incoherente', 'doublon']

export const THRESHOLD = 60
export const WEIGHTS = { light: 35, humidity: 25, temperature: 10, visits: 30 } as const

/** Smooth daily cycles with slight noise. Same seed, same data. */
export function simulate(seed = 2046, days = 14): Dataset {
  const r = seeded(seed)
  const readings: Reading[] = []
  for (let d = 0; d < days; d++) {
    readings.push({
      day: d,
      lux: Math.round(150 + 40 * Math.sin((d / 7) * Math.PI * 2) + (r() - 0.5) * 12),
      rh: Math.round((54 + 4 * Math.sin((d / 5) * Math.PI) + (r() - 0.5) * 2) * 10) / 10,
      temp: Math.round((21 + 1.2 * Math.sin((d / 6) * Math.PI) + (r() - 0.5) * 0.6) * 10) / 10,
    })
  }
  const visits: Visit[] = [
    { id: 'v1', day: 1 },
    { id: 'v2', day: 4 },
    { id: 'v3', day: 9 },
  ]
  return { readings, visits, days }
}

/** Injects the anomaly of a case into a clean dataset. */
export function withAnomaly(data: Dataset, c: AnomalyCase): Dataset {
  const readings = data.readings.map((x) => ({ ...x }))
  const visits = data.visits.map((v) => ({ ...v }))
  if (c === 'manquante') readings[6].lux = null
  if (c === 'incoherente') readings[8].rh = 3 // the sensor says the room is a desert, the others disagree
  if (c === 'doublon') visits.push({ id: 'v3', day: 9 }) // the same visit counted twice
  return { ...data, readings, visits }
}

export interface Step {
  label: string
  value: number
  rule: string
}

export interface IndexResult {
  value: number
  steps: Step[]
  /** what the correction changed, in plain words */
  notes: string[]
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
const round1 = (x: number) => Math.round(x * 10) / 10

/**
 * The forgetting index, 0 to 100. Pure function.
 * - naive: what the device shows (missing lux counted as 0, no check, every visit counted)
 * - corrected: missing values left out, impossible values replaced by the mean of their neighbours,
 *   duplicate visits counted once.
 */
export function forgettingIndex(data: Dataset, mode: 'naive' | 'corrected'): IndexResult {
  const notes: string[] = []
  let lux = data.readings.map((x) => x.lux)
  let rh = data.readings.map((x) => x.rh)
  let visits = data.visits
  if (mode === 'corrected') {
    const missing = lux.filter((x) => x === null).length
    if (missing) notes.push(`${missing} relevé de lumière manquant laissé de côté au lieu d’être compté comme 0 lux.`)
    lux = lux.filter((x) => x !== null)
    const sorted = [...rh].sort((a, b) => a - b)
    const median = sorted[Math.floor(sorted.length / 2)]
    const bad = (v: number) => Math.abs(v - median) > 20
    rh = rh.map((v, i) => {
      if (!bad(v)) return v
      const neighbours = [rh[i - 1], rh[i + 1]].filter((x): x is number => typeof x === 'number' && !bad(x))
      const ref = round1(neighbours.length ? mean(neighbours) : median)
      notes.push(`Humidité du jour ${i + 1} : ${v} % contredit les autres capteurs (environ ${median} %), remplacée par la moyenne de ses voisins, ${ref} %.`)
      return ref
    })
    const seen = new Set<string>()
    const before = visits.length
    visits = visits.filter((v) => (seen.has(v.id) ? false : (seen.add(v.id), true)))
    if (visits.length < before) notes.push(`${before - visits.length} visite comptée deux fois, gardée une seule fois.`)
  }
  const luxValues = lux.map((x) => x ?? 0)
  const meanLux = mean(luxValues)
  const meanRh = mean(rh)
  const meanT = mean(data.readings.map((x) => x.temp))
  const lastVisit = Math.max(...visits.map((v) => v.day), 0)
  const daysSince = data.days - 1 - lastVisit
  const light = WEIGHTS.light * clamp01(meanLux / 200)
  const humidity = WEIGHTS.humidity * clamp01(Math.abs(meanRh - 50) / 20)
  const temperature = WEIGHTS.temperature * clamp01(Math.abs(meanT - 20) / 5)
  const rarity = WEIGHTS.visits * (0.5 * clamp01(daysSince / 14) + 0.5 * (1 - clamp01(visits.length / 6)))
  const steps: Step[] = [
    { label: 'Lumière', value: round1(light), rule: `moyenne ${round1(meanLux)} lux ÷ 200 lux × ${WEIGHTS.light}` },
    { label: 'Humidité', value: round1(humidity), rule: `écart à 50 % : ${round1(Math.abs(meanRh - 50))} points ÷ 20 × ${WEIGHTS.humidity}` },
    { label: 'Température', value: round1(temperature), rule: `écart à 20 °C : ${round1(Math.abs(meanT - 20))} °C ÷ 5 × ${WEIGHTS.temperature}` },
    {
      label: 'Oubli des visiteurs',
      value: round1(rarity),
      rule: `${daysSince} jours sans visite et ${visits.length} visites en ${data.days} jours, pondérés sur ${WEIGHTS.visits}`,
    },
  ]
  const value = round1(Math.min(100, steps.reduce((a, s) => a + s.value, 0)))
  return { value, steps, notes }
}

/** The index shown in the museum interface from the start: it rises with the story. */
export function storyIndex(trialsDone: number, finale: 'none' | 'forgotten' | 'restored'): number {
  const base = forgettingIndex(simulate(), 'corrected').value
  if (finale === 'forgotten') return 100
  if (finale === 'restored') return Math.round(base * 0.5)
  return Math.round(Math.min(THRESHOLD - 1, base + trialsDone * 4))
}
