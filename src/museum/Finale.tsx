// "You are the museum now": place the object, tell Lune what you saw, the reveal, the last wall.
import { useEffect, useState } from 'react'
import type { Branch } from '../core/progress'
import { speak, speakAll } from '../core/speak'
import { useProgress } from '../core/store'
import { announce } from '../core/ui'
import { Button, Panel } from '../kit'
import { BackToMap } from './RoomOverlay'

export const RECALLS: { b: Branch; line: string; question: string; choices: string[]; answer: number; hint: string }[] = [
  { b: 1, line: 'fin-q1', question: 'Il y avait une femme, et une photocopieuse. Comment s’appelait-elle ?', choices: ['Katalin Karikó', 'Marie Curie', 'Ada Lovelace'], answer: 0, hint: 'Le Veilleur se réchauffe vers la première branche : l’ARN messager, un prix Nobel en 2023.' },
  { b: 2, line: 'fin-q2', question: 'Des millions de gens lisaient des mots tordus. Qu’est-ce qu’ils sauvaient ?', choices: ['De vieux livres', 'Des mots de passe', 'Des langues anciennes gravées dans la pierre'], answer: 0, hint: 'Le Veilleur luit doucement : des pages jaunies que les ordinateurs n’arrivaient pas à lire.' },
  { b: 3, line: 'fin-q3', question: 'Et un jour, un écran a répondu. Qui était-ce ?', choices: ['Une machine qui parlait, ChatGPT, en 2022', 'Un humain caché derrière l’écran', 'Personne, l’écran était vide'], answer: 0, hint: 'Le Veilleur tremble : le 30 novembre 2022, quelqu’un a écrit bonjour.' },
]

export function Finale() {
  const p = useProgress((s) => s.p)
  const [hint, setHint] = useState<string | null>(null)
  const [wish, setWish] = useState(p.wish)
  const [stage, setStage] = useState<'place' | 'recall' | 'reveal' | 'wall' | 'done'>(
    p.finale === 'restored' ? (p.wish ? 'done' : 'wall') : p.objectPlaced ? 'recall' : 'place',
  )
  const next = RECALLS.find((r) => !p.recalls[r.b])

  useEffect(() => {
    if (stage === 'place') void speak('oubli-6')
  }, [stage])
  useEffect(() => {
    if (stage === 'recall' && next) void speak(next.line)
  }, [stage, next])

  const place = async () => {
    useProgress.getState().place()
    await speakAll(['fin-1', 'fin-2'])
    setStage('recall')
  }
  const answer = async (i: number) => {
    if (!next) return
    if (i !== next.answer) return setHint(next.hint)
    setHint(null)
    useProgress.getState().recall(next.b)
    announce('La branche revient à la vie.')
    await speak('fin-3')
    if (useProgress.getState().p.finale === 'restored') {
      setStage('reveal')
      await speakAll(['fin-4', 'fin-5', 'fin-6', 'fin-7', 'fin-8', 'fin-9', 'fin-10', 'fin-11'])
      setStage('wall')
    }
  }
  const write = async () => {
    useProgress.getState().setWish(wish.trim())
    setStage('done')
    await speak('fin-12')
  }

  return (
    <div className="room-overlay">
      <BackToMap />
      {stage === 'place' && (
        <Panel title="Un socle vide" className="memory-panel">
          <p>Le Veilleur, dans votre main, brille et tire vers le socle.</p>
          <Button variant="primary" onClick={() => void place()}>Poser le Veilleur sur le socle</Button>
        </Panel>
      )}
      {stage === 'recall' && next && (
        <Panel title="Racontez-moi" className="memory-panel">
          <p>{next.question}</p>
          <div className="quiz__choices">
            {next.choices.map((c, i) => <Button key={c} onClick={() => void answer(i)}>{c}</Button>)}
          </div>
          {hint && <p className="quiz__hint" role="status">{hint}</p>}
        </Panel>
      )}
      {stage === 'reveal' && (
        <Panel title="Ce musée n’est pas dans votre tête" className="memory-panel">
          <p>Écoutez Lune.</p>
        </Panel>
      )}
      {(stage === 'wall' || stage === 'done') && (
        <Panel title="Le dernier mur" className="memory-panel">
          {stage === 'wall' ? (
            <form onSubmit={(e) => { e.preventDefault(); if (wish.trim()) void write() }}>
              <label htmlFor="wish">Qu’est-ce que tu vas construire avant 2046 ? (140 caractères, reste sur ton appareil)</label>
              <textarea id="wish" maxLength={140} rows={3} value={wish} onChange={(e) => setWish(e.target.value)} />
              <p className="counter" aria-live="polite">{wish.length} / 140</p>
              <Button variant="primary" type="submit" disabled={!wish.trim()}>L’écrire sur le mur</Button>
            </form>
          ) : (
            <p className="wish">« {p.wish} »</p>
          )}
        </Panel>
      )}
    </div>
  )
}
