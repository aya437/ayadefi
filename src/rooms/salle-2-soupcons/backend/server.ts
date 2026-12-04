import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { validInspecteurInput } from '../../../core/aiSchema'
import type { Level } from '../../../core/progress'
import type { QuizOptionId, TurnTelemetry } from '../detectiveEngine'
import { evaluateStatelessInspecteur, isAnthropicConfigured } from './llmService'
import { SessionStore } from './sessionStore'
import { TEST_HTML } from './testPage'

const MAX_BODY_BYTES = 8192
const RATE_LIMIT_WINDOW_MS = 3_600_000
const DEFAULT_MAX_REQ_PER_HOUR = 180

export interface Salle2ServerOptions {
  store?: SessionStore
  maxRequestsPerHour?: number
  allowedOrigin?: string
}

function sendJson(res: ServerResponse, status: number, payload: unknown, allowedOrigin: string) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'access-control-allow-origin': allowedOrigin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
  })
  res.end(body)
}

async function readJsonBody(req: IncomingMessage): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }> {
  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    total += buf.length
    if (total > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Requête trop volumineuse.' }
    }
    chunks.push(buf)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return { ok: true, data: {} }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: 'Objet JSON attendu.' }
    }
    return { ok: true, data: parsed as Record<string, unknown> }
  } catch {
    return { ok: false, status: 400, error: 'JSON invalide.' }
  }
}

export function createSalle2Server(options: Salle2ServerOptions = {}): Server {
  const store = options.store ?? new SessionStore()
  const maxReq = options.maxRequestsPerHour ?? DEFAULT_MAX_REQ_PER_HOUR
  const allowedOrigin = options.allowedOrigin ?? process.env.ALLOWED_ORIGIN ?? '*'
  const hits = new Map<string, { count: number; since: number }>()

  const isRateLimited = (ip: string): boolean => {
    const now = Date.now()
    const entry = hits.get(ip)
    if (!entry || now - entry.since > RATE_LIMIT_WINDOW_MS) {
      hits.set(ip, { count: 1, since: now })
      return false
    }
    entry.count += 1
    return entry.count > maxReq
  }

  return createServer(async (req, res) => {
    const method = (req.method ?? 'GET').toUpperCase()
    if (method === 'OPTIONS') {
      res.writeHead(204, {
        'access-control-allow-origin': allowedOrigin,
        'access-control-allow-methods': 'GET, POST, OPTIONS',
        'access-control-allow-headers': 'content-type',
      })
      res.end()
      return
    }

    const ip = String(req.headers['x-forwarded-for'] ?? req.socket.remoteAddress ?? 'local').split(',')[0].trim()
    if (isRateLimited(ip)) {
      sendJson(res, 429, { error: 'Trop de requêtes. Reprenez votre souffle.' }, allowedOrigin)
      return
    }

    const reqUrl = new URL(req.url ?? '/', 'http://localhost')
    const path = reqUrl.pathname

    try {
      if (method === 'GET' && (path === '/test' || path === '/play')) {
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
        })
        res.end(TEST_HTML)
        return
      }

      if (method === 'GET' && path === '/') {
        sendJson(
          res,
          200,
          {
            ok: true,
            service: 'Inspecteur Turing-46 · Backend Node.js (Salle 2 : To IA or not to BE)',
            mode: isAnthropicConfigured() ? 'anthropic' : 'offline-forensic',
            testUI: '/test',
            endpoints: {
              testPage: 'GET /test',
              health: 'GET /api/salle-2/health',
              journal: 'GET /api/salle-2/journal?turn=1..6',
              start: 'POST /api/salle-2/start',
              answer: 'POST /api/salle-2/answer',
              confess: 'POST /api/salle-2/confess',
              quit: 'POST /api/salle-2/quit',
              inspecteur: 'POST /api/salle-2/inspecteur',
            },
          },
          allowedOrigin,
        )
        return
      }

      if (method === 'GET' && path === '/api/salle-2/health') {
        sendJson(
          res,
          200,
          {
            ok: true,
            service: 'salle-2-inspecteur-turing-46',
            mode: isAnthropicConfigured() ? 'anthropic' : 'offline-forensic',
            activeSessions: store.activeCount,
          },
          allowedOrigin,
        )
        return
      }

      if (method === 'GET' && path === '/api/salle-2/journal') {
        const turnRaw = reqUrl.searchParams.get('turn')
        const turnNum = turnRaw ? Number(turnRaw) : undefined
        const sessionId = reqUrl.searchParams.get('sessionId') ?? undefined
        sendJson(res, 200, store.getJournal(Number.isFinite(turnNum) ? turnNum : undefined, sessionId), allowedOrigin)
        return
      }

      if (method === 'POST' && path === '/api/salle-2/start') {
        const body = await readJsonBody(req)
        if (!body.ok) {
          sendJson(res, body.status, { error: body.error }, allowedOrigin)
          return
        }
        const level = typeof body.data.level === 'string' ? (body.data.level as Level) : 'moyen'
        const v = body.data.variant
        const forcedVariant = v === 0 || v === 1 || v === 2 || v === 3 ? v : undefined
        sendJson(res, 201, store.start(level, forcedVariant), allowedOrigin)
        return
      }

      if (method === 'POST' && path === '/api/salle-2/answer') {
        const body = await readJsonBody(req)
        if (!body.ok) {
          sendJson(res, body.status, { error: body.error }, allowedOrigin)
          return
        }
        const sessionId = typeof body.data.sessionId === 'string' ? body.data.sessionId : ''
        const answer = typeof body.data.answer === 'string' ? body.data.answer : ''
        const quizOption = typeof body.data.quizOption === 'string' ? (body.data.quizOption as QuizOptionId) : undefined
        const telemetry =
          typeof body.data.telemetry === 'object' && body.data.telemetry !== null
            ? (body.data.telemetry as Partial<TurnTelemetry>)
            : undefined

        if (!sessionId) {
          sendJson(res, 400, { error: 'sessionId requis.' }, allowedOrigin)
          return
        }

        const result = await store.answer(sessionId, answer, quizOption, telemetry)
        if (!result.ok) {
          sendJson(res, result.status, { error: result.error }, allowedOrigin)
          return
        }
        sendJson(res, 200, result.data, allowedOrigin)
        return
      }

      if (method === 'POST' && path === '/api/salle-2/confess') {
        const body = await readJsonBody(req)
        if (!body.ok) {
          sendJson(res, body.status, { error: body.error }, allowedOrigin)
          return
        }
        const sessionId = typeof body.data.sessionId === 'string' ? body.data.sessionId : ''
        const confession = body.data.confession
        if (!sessionId || (confession !== 'human' && confession !== 'ai')) {
          sendJson(res, 400, { error: 'sessionId et confession ("human" | "ai") requis.' }, allowedOrigin)
          return
        }
        const result = store.confess(sessionId, confession)
        if (!result.ok) {
          sendJson(res, result.status, { error: result.error }, allowedOrigin)
          return
        }
        sendJson(res, 200, result, allowedOrigin)
        return
      }

      if (method === 'POST' && path === '/api/salle-2/quit') {
        const body = await readJsonBody(req)
        if (!body.ok) {
          sendJson(res, body.status, { error: body.error }, allowedOrigin)
          return
        }
        const sessionId = typeof body.data.sessionId === 'string' ? body.data.sessionId : ''
        sendJson(res, 200, store.quit(sessionId), allowedOrigin)
        return
      }

      if (method === 'POST' && path === '/api/salle-2/inspecteur') {
        const body = await readJsonBody(req)
        if (!body.ok) {
          sendJson(res, body.status, { error: body.error }, allowedOrigin)
          return
        }
        if (!validInspecteurInput(body.data)) {
          sendJson(res, 400, { error: 'Format InspecteurInput invalide.' }, allowedOrigin)
          return
        }
        const { output } = await evaluateStatelessInspecteur(body.data)
        sendJson(res, 200, output, allowedOrigin)
        return
      }

      sendJson(res, 404, { error: 'Route introuvable.' }, allowedOrigin)
    } catch {
      sendJson(res, 500, { error: 'Erreur interne du Poste de Contrôle.' }, allowedOrigin)
    }
  })
}

const normalizeUrl = (url: string) => decodeURIComponent(url).replace(/\\/g, '/').toLowerCase()

const isMain =
  typeof process !== 'undefined' &&
  !process.env.VITEST &&
  process.argv.slice(1).some((arg) => {
    try {
      return normalizeUrl(import.meta.url) === normalizeUrl(pathToFileURL(resolve(arg)).href)
    } catch {
      return false
    }
  })

if (isMain) {
  const port = Number(process.env.PORT ?? 3001)
  const server = createSalle2Server()
  server.listen(port, () => {
    const mode = isAnthropicConfigured() ? 'Anthropic Claude' : 'Moteur médico-légal local (sans clé API)'
    console.log(`[salle-2] Inspecteur Turing-46 prêt sur http://localhost:${port} (${mode})`)
  })
}
