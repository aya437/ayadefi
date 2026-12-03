// Browser side of the AI service. Sends a task name and small validated data to /api/ai.
// Any failure (no key, network, limit, invalid answer) falls back to the scripted version.
import { croupierFallback, inspecteurFallback } from './aiFallback'
import {
  validCroupierInput,
  validCroupierOutput,
  validInspecteurInput,
  validInspecteurOutput,
  type AITask,
} from './aiSchema'
import { useUi } from './ui'

const TIMEOUT_MS = 9000
let offline = import.meta.env.DEV && !import.meta.env.VITE_USE_AI

const fallbacks = {
  croupier: croupierFallback,
  inspecteur: inspecteurFallback,
} as const

const validIn = { croupier: validCroupierInput, inspecteur: validInspecteurInput }
const validOut = { croupier: validCroupierOutput, inspecteur: validInspecteurOutput }

function goOffline() {
  offline = true
  useUi.getState().set({ offlineAI: true })
}

export async function askAI<T>(task: AITask, input: unknown): Promise<T> {
  if (!validIn[task](input)) throw new Error(`askAI(${task}): invalid input`)
  const local = () => fallbacks[task](input as never) as T
  if (offline) {
    useUi.getState().set({ offlineAI: true })
    return local()
  }
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS)
  try {
    const r = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ task, input }),
      signal: ctl.signal,
    })
    if (!r.ok) {
      // 503 = no key, 429 = limit: stay offline for this visit
      if (r.status === 503 || r.status === 429 || r.status === 404) goOffline()
      return local()
    }
    const data: unknown = await r.json()
    if (!validOut[task](data)) return local()
    useUi.getState().set({ offlineAI: false })
    return data as T
  } catch {
    goOffline()
    return local()
  } finally {
    clearTimeout(timer)
  }
}
