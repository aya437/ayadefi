import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { validInspecteurOutput } from '../../../core/aiSchema'
import { createSalle2Server } from './server'

let baseUrl = ''
const server = createSalle2Server({ maxRequestsPerHour: 1000 })

beforeAll(async () => {
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo
      baseUrl = `http://127.0.0.1:${addr.port}`
      resolve()
    })
  })
})

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()))
  })
})

async function postJson<T>(path: string, body: unknown): Promise<{ status: number; data: T }> {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = (await res.json()) as T
  return { status: res.status, data }
}

describe('salle-2 Node HTTP backend', () => {
  it('serves the temporary HTML test UI on GET /test', async () => {
    const res = await fetch(`${baseUrl}/test`)
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/html')
    const html = await res.text()
    expect(html).toContain('Inspecteur Turing-46')
    expect(html).toContain('/api/salle-2/start')
    expect(html).toContain('user-select: none')
    expect(html).toContain('journalTamperCount')
  })

  it('serves health and expandable Museum Journal with turn highlighting', async () => {
    const healthRes = await fetch(`${baseUrl}/api/salle-2/health`)
    expect(healthRes.status).toBe(200)
    const health = (await healthRes.json()) as { ok: boolean; service: string }
    expect(health.ok).toBe(true)
    expect(health.service).toBe('salle-2-inspecteur-turing-46')

    const journalRes = await fetch(`${baseUrl}/api/salle-2/journal?turn=3`)
    expect(journalRes.status).toBe(200)
    const journal = (await journalRes.json()) as {
      highlightedEventId: string
      events: Array<{ id: string }>
    }
    expect(journal.highlightedEventId).toBe('corona')
    expect(journal.events[0].id).toBe('corona')
    expect(journal.events.length).toBeGreaterThanOrEqual(6)
  })

  it('rotates through 4 distinct randomized question sets across 4 consecutive sessions', async () => {
    const q1Set = new Set<string>()
    const variant1Set = new Set<number>()
    const variant3Set = new Set<number>()
    for (let i = 0; i < 4; i++) {
      const s = await postJson<{
        sessionId: string
        question: string
        variantSet: Record<string, number>
      }>('/api/salle-2/start', { level: 'moyen' })
      expect(s.status).toBe(201)
      q1Set.add(s.data.question)
      variant1Set.add(s.data.variantSet['1'])
      variant3Set.add(s.data.variantSet['3'])
    }
    expect(q1Set.size).toBe(4)
    expect(variant1Set.size).toBe(4)
    expect(variant3Set.size).toBe(4)
  })

  it('accepts game telemetry payloads and keeps old telemetry payloads working', async () => {
    // Old telemetry payload without game fields on variant 0
    const sOld = await postJson<{ sessionId: string }>('/api/salle-2/start', { level: 'moyen', variant: 0 })
    const oldRes = await postJson<{ nextTurn: number; suspicion: number }>('/api/salle-2/answer', {
      sessionId: sOld.data.sessionId,
      answer: 'six doigts',
      telemetry: { ms: 4200, pasted: false, keystrokes: 10 },
    })
    expect(oldRes.status).toBe(200)
    expect(oldRes.data.nextTurn).toBe(2)

    // New game payload on variant 1 (Turn 1 = blitz-vf)
    const sGame = await postJson<{
      sessionId: string
      format: string
      game?: { type: string }
    }>('/api/salle-2/start', { level: 'moyen', variant: 1 })
    expect(sGame.status).toBe(201)
    expect(sGame.data.format).toBe('game')
    expect(sGame.data.game?.type).toBe('blitz-vf')

    const gameRes = await postJson<{ nextTurn: number; suspicion: number }>('/api/salle-2/answer', {
      sessionId: sGame.data.sessionId,
      answer: 'Blitz : 5/5 (1 s).',
      telemetry: {
        ms: 1050,
        pasted: false,
        keystrokes: 5,
        gameType: 'blitz-vf',
        gameMs: 1050,
        reactionTimesMs: [200, 210, 205, 215, 220],
        gameErrors: 0,
        gameScore: 5,
      },
    })
    expect(gameRes.status).toBe(200)
    expect(gameRes.data.suspicion).toBeGreaterThan(55)

    // New puzzle payload on variant 2 (Turn 1 = anagramme)
    const sPuzzle = await postJson<{
      sessionId: string
      format: string
      game?: { type: string }
    }>('/api/salle-2/start', { level: 'moyen', variant: 2 })
    expect(sPuzzle.status).toBe(201)
    expect(sPuzzle.data.format).toBe('game')
    expect(sPuzzle.data.game?.type).toBe('anagramme')

    const puzzleRes = await postJson<{ nextTurn: number; suspicion: number }>('/api/salle-2/answer', {
      sessionId: sPuzzle.data.sessionId,
      answer: 'doigts',
      telemetry: {
        ms: 6800,
        pasted: false,
        keystrokes: 12,
        puzzleType: 'anagramme',
        attempts: 2,
        attemptTimesMs: [3200, 3600],
        hintsUsed: 0,
        solved: true,
        totalMs: 6800,
      },
    })
    expect(puzzleRes.status).toBe(200)
    expect(puzzleRes.data.nextTurn).toBe(2)
    expect(puzzleRes.data.suspicion).toBeLessThan(50)
  })

  it('completes a full 6-turn human interrogation and issues automatic verdict + confession', async () => {
    const start = await postJson<{
      sessionId: string
      turn: number
      question: string
      journalEventId: string
    }>('/api/salle-2/start', { level: 'facile', variant: 0 })
    expect(start.status).toBe(201)
    expect(start.data.turn).toBe(1)
    expect(start.data.journalEventId).toBe('gen-ai')

    const sid = start.data.sessionId

    const t1 = await postJson<{ nextTurn: number; verdict: null }>('/api/salle-2/answer', {
      sessionId: sid,
      answer: 'bah je laisse trainer mes chaussettes et je perds mes clés mdr',
      telemetry: { ms: 6500, pasted: false, keystrokes: 50 },
    })
    expect(t1.status).toBe(200)
    expect(t1.data.nextTurn).toBe(2)
    expect(t1.data.verdict).toBeNull()

    const t2 = await postJson<{ nextTurn: number; quizOptions?: unknown[] }>('/api/salle-2/answer', {
      sessionId: sid,
      answer: 'ouais recevoir un mail bidon écrit par une machine ça énerve',
      telemetry: { ms: 7100, pasted: false, keystrokes: 58 },
    })
    expect(t2.status).toBe(200)
    expect(t2.data.nextTurn).toBe(3)
    expect(t2.data.quizOptions).toHaveLength(3)

    // Turn 3 requires quizOption A/B/C
    const badT3 = await postJson<{ error: string }>('/api/salle-2/answer', {
      sessionId: sid,
      answer: 'je sais pas',
    })
    expect(badT3.status).toBe(400)

    const t3 = await postJson<{ nextTurn: number }>('/api/salle-2/answer', {
      sessionId: sid,
      quizOption: 'C',
      answer: 'les casques holographiques c’est faux en 2020 on était en pyjama',
      telemetry: { ms: 5800, pasted: false, keystrokes: 60 },
    })
    expect(t3.status).toBe(200)
    expect(t3.data.nextTurn).toBe(4)

    const t4 = await postJson<{ nextTurn: number }>('/api/salle-2/answer', {
      sessionId: sid,
      answer: 'bah un bas de pyjama mdr',
      telemetry: { ms: 6200, pasted: false, keystrokes: 24 },
    })
    expect(t4.status).toBe(200)
    expect(t4.data.nextTurn).toBe(5)

    const t5 = await postJson<{ nextTurn: number }>('/api/salle-2/answer', {
      sessionId: sid,
      answer: 'même sans bouchons je rate mon réveil et j’ai la flemme',
      telemetry: { ms: 5400, pasted: false, keystrokes: 48 },
    })
    expect(t5.status).toBe(200)
    expect(t5.data.nextTurn).toBe(6)

    const t6 = await postJson<{
      status: string
      nextTurn: null
      canPass: boolean
      verdict: { kind: string; verdictLabel: string; forensicSummary: string; reasons: string[]; doubt: string }
    }>('/api/salle-2/answer', {
      sessionId: sid,
      answer: 'euh mon chat a bloqué la porte avec mes chaussettes',
      telemetry: { ms: 4900, pasted: false, keystrokes: 44 },
    })
    expect(t6.status).toBe(200)
    expect(t6.data.status).toBe('completed')
    expect(t6.data.nextTurn).toBeNull()
    expect(t6.data.canPass).toBe(true)
    expect(t6.data.verdict.kind).toBe('human')
    expect(t6.data.verdict.verdictLabel).toBe('HUMAIN CERTIFIÉ')
    expect(t6.data.verdict.reasons).toHaveLength(3)
    expect(t6.data.verdict.doubt.length).toBeGreaterThan(10)

    const confess = await postJson<{ ok: boolean; guessedRight: boolean; reply: string }>('/api/salle-2/confess', {
      sessionId: sid,
      confession: 'human',
    })
    expect(confess.status).toBe(200)
    expect(confess.data.ok).toBe(true)
    expect(confess.data.guessedRight).toBe(true)
  })

  it('detects copy-pasted AI answers via hidden telemetry and allows quitting anytime', async () => {
    const startAi = await postJson<{ sessionId: string }>('/api/salle-2/start', { level: 'difficile', variant: 0 })
    const sid = startAi.data.sessionId

    const aiPayloads = [
      { answer: 'Il est important de souligner que je suis toujours ponctuel et sans faille.' },
      { answer: 'Premièrement, l’authenticité prime. Deuxièmement, l’automatisation est froide.' },
      { quizOption: 'C', answer: 'En conclusion, les casques holographiques sont une hallucination.' },
      { answer: 'Il convient de noter que ces comportements étaient logiques.' },
      { answer: 'En effet, malgré l’absence d’embouteillages, l’erreur humaine subsiste.' },
      { answer: 'En tant qu’IA, je solliciterais respectueusement votre permission de sortir.' },
    ]

    let lastRes: {
      status: number
      data: { status: string; verdict: { kind: string; verdictLabel: string; totalPastes: number } | null }
    } | null = null

    for (const p of aiPayloads) {
      lastRes = await postJson('/api/salle-2/answer', {
        sessionId: sid,
        ...p,
        telemetry: { ms: 750, pasted: true, pasteCount: 1, pastedChars: p.answer.length, keystrokes: 1 },
      })
      expect(lastRes.status).toBe(200)
    }

    expect(lastRes?.data.status).toBe('completed')
    expect(lastRes?.data.verdict?.kind).toBe('ai')
    expect(lastRes?.data.verdict?.verdictLabel).toBe('IA ROGUE SUSPECTÉE')
    expect(lastRes?.data.verdict?.totalPastes).toBe(6)

    // Test quitting mid-interrogation
    const startQuit = await postJson<{ sessionId: string }>('/api/salle-2/start', { level: 'moyen' })
    const quitRes = await postJson<{ ok: boolean; status: string; farewellLine: string }>('/api/salle-2/quit', {
      sessionId: startQuit.data.sessionId,
    })
    expect(quitRes.status).toBe(200)
    expect(quitRes.data.ok).toBe(true)
    expect(quitRes.data.status).toBe('quit')
  })

  it('supports stateless /api/salle-2/inspecteur compatible with core aiSchema', async () => {
    const res = await postJson('/api/salle-2/inspecteur', {
      limit: 6,
      answers: [
        {
          question: 'Quel est votre pire défaut ?',
          answer: 'j’oublie toujours où je pose mes lunettes lol',
          ms: 4200,
          pasted: false,
        },
      ],
    })
    expect(res.status).toBe(200)
    expect(validInspecteurOutput(res.data)).toBe(true)
  })
})
