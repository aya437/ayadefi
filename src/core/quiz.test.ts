import { describe, expect, it } from 'vitest'
import { answerQuiz, prepareQuiz, startQuiz, validateQuiz, type RoomQuiz } from './quiz'
import quiz1 from '../rooms/salle-1-hasard/quiz'
import quiz2 from '../rooms/salle-2-soupcons/quiz'
import quiz3 from '../rooms/salle-3-casse-site/quiz'

const q = (n: number) => ({ q: `Q${n}`, choices: ['a', 'b', 'c'], answer: 0 })
const quiz: RoomQuiz = { facile: [q(1), q(2), q(3)], moyen: [q(1), q(2), q(3), q(4)], difficile: [1, 2, 3, 4, 5].map(q) }

const right = (qs: ReturnType<typeof prepareQuiz>, i: number) => qs[i].answer
const wrong = (qs: ReturnType<typeof prepareQuiz>, i: number) => (qs[i].answer + 1) % qs[i].choices.length

describe('quiz', () => {
  it('uses the right number of questions per level and keeps answers coherent after shuffling', () => {
    for (const [level, n] of [['facile', 3], ['moyen', 4], ['difficile', 5]] as const) {
      const qs = prepareQuiz(quiz, level, 42)
      expect(qs).toHaveLength(n)
      qs.forEach((x) => expect(x.choices[x.answer]).toBe('a'))
    }
  })

  it('changes the order on retry', () => {
    const a = prepareQuiz(quiz, 'difficile', 1).map((x) => x.q).join()
    const b = prepareQuiz(quiz, 'difficile', 2).map((x) => x.q).join()
    expect(a).not.toBe(b)
  })

  it('facile: free retries on each question', () => {
    const qs = prepareQuiz(quiz, 'facile', 3)
    let s = startQuiz()
    s = answerQuiz(s, qs, 'facile', wrong(qs, 0))
    expect(s.status).toBe('playing')
    expect(s.index).toBe(0)
    for (let i = 0; i < 3; i++) s = answerQuiz(s, qs, 'facile', right(qs, i))
    expect(s.status).toBe('passed')
  })

  it('moyen: one mistake allowed, two fail', () => {
    const qs = prepareQuiz(quiz, 'moyen', 3)
    let s = answerQuiz(startQuiz(), qs, 'moyen', wrong(qs, 0))
    expect(s.status).toBe('playing')
    for (let i = 1; i < 4; i++) s = answerQuiz(s, qs, 'moyen', right(qs, i))
    expect(s.status).toBe('passed')
    let t = answerQuiz(startQuiz(), qs, 'moyen', wrong(qs, 0))
    t = answerQuiz(t, qs, 'moyen', wrong(qs, 1))
    expect(t.status).toBe('failed')
  })

  it('difficile: no mistakes, timeout counts as one', () => {
    const qs = prepareQuiz(quiz, 'difficile', 3)
    expect(answerQuiz(startQuiz(), qs, 'difficile', -1).status).toBe('failed')
  })

  it('the three team quiz files are valid', () => {
    expect(validateQuiz(quiz1)).toEqual([])
    expect(validateQuiz(quiz2)).toEqual([])
    expect(validateQuiz(quiz3)).toEqual([])
  })
})
