// The Vault after the Grand Oubli: set the lamp down, remember one thing per wing, the reveal, the letter, dawn.
// Plain HTML version; the staged scene comes in prompts 09 and 11.
import { useEffect, useState } from 'react'
import { BRANCHES, LETTER_MAX, NAME_MAX, type Branch } from '../core/progress'
import { speak, speakAll } from '../core/speak'
import { useProgress } from '../core/store'
import { announce } from '../core/ui'
import { actionCards, RECALL_ROOMS, rooms, type MemoryRoom } from '../content/rooms'
import { Button, Panel } from '../kit'
import { BackToMap } from './RoomOverlay'
import { UI } from '../content/texts'

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Free words count when they hold one of the accepted ideas. */
export function remembers(text: string, ideas: string[]) {
  const t = plain(text)
  return t.trim().length > 0 && ideas.some((i) => t.includes(plain(i)))
}

const recallOf = (b: Branch) => (rooms[RECALL_ROOMS[b]] as MemoryRoom).recall!
const LINES: Record<Branch, string> = { 1: 'fin-q1', 2: 'fin-q2', 3: 'fin-q3' }

export function Finale() {
  const p = useProgress((s) => s.p)
  const next = BRANCHES.find((b) => !p.recalls[b])
  const [hint, setHint] = useState<string | null>(null)
  const [words, setWords] = useState('')
  const [card, setCard] = useState<string | null>(p.letter?.card ?? null)
  const [text, setText] = useState(p.letter?.text ?? '')
  const [name, setName] = useState(p.letter?.name ?? '')
  const [stage, setStage] = useState<'place' | 'recall' | 'reveal' | 'letter' | 'done'>(
    p.finale === 'restored' ? (p.letter ? 'done' : 'letter') : p.lampPlaced ? 'recall' : 'place',
  )

  useEffect(() => {
    if (stage === 'recall' && next) void speak(LINES[next])
  }, [stage, next])

  const place = async () => {
    useProgress.getState().placeLamp()
    await speak('fin-1')
    setStage('recall')
  }
  const answer = async (ok: boolean) => {
    if (!next) return
    if (!ok) {
      setHint(recallOf(next).hint)
      void speak('fin-hint')
      return
    }
    setHint(null)
    setWords('')
    useProgress.getState().recall(next)
    announce(`${rooms[RECALL_ROOMS[next]].wing} se rallume.`)
    await speak('fin-yes')
    if (useProgress.getState().p.finale === 'restored') {
      setStage('reveal')
      // never more than three lines in a row: a silence, then the truth at the round door
      await speakAll(['fin-face', 'fin-voice'])
      await new Promise((r) => setTimeout(r, 1200))
      await speakAll(['lamp-1', 'lamp-2', 'lamp-3'])
      setStage('letter')
      void speak('letter')
    }
  }
  const send = async () => {
    useProgress.getState().writeLetter({ text, card, name })
    setStage('done')
    await speakAll(['stamp', 'coat', 'dawn'])
    await new Promise((r) => setTimeout(r, 1500))
    await speakAll(['finish', 'last'])
  }

  const r = next ? recallOf(next) : null
  return (
    <div className="room-overlay">
      <BackToMap />
      {stage === 'place' && (
        <Panel title="Un socle vide" className="memory-panel">
          <p>Dans votre poche, l’ampoule brille encore. Le socle a sa forme.</p>
          <Button variant="primary" onClick={() => void place()}>{UI.placeLamp}</Button>
        </Panel>
      )}
      {stage === 'recall' && r && next && (
        <Panel title="Racontez-moi" className="memory-panel">
          <p>{r.question}</p>
          <form onSubmit={(e) => { e.preventDefault(); void answer(remembers(words, r.ideas)) }}>
            <label htmlFor="recall-words">Avec vos mots</label>
            <input id="recall-words" value={words} maxLength={140} autoComplete="off" onChange={(e) => setWords(e.target.value)} />
            <Button type="submit" disabled={!words.trim()}>{UI.say}</Button>
          </form>
          <p>Ou choisissez :</p>
          <div className="quiz__choices">
            {r.choices.map((c, i) => <Button key={c} onClick={() => void answer(i === r.answer)}>{c}</Button>)}
          </div>
          {hint && <p className="quiz__hint" role="status">{hint}</p>}
        </Panel>
      )}
      {stage === 'reveal' && (
        <Panel title="Vingt watts" className="memory-panel">
          <p>Cette lampe, c’est vous qui me l’avez prêtée.</p>
        </Panel>
      )}
      {stage === 'letter' && (
        <Panel title="Une lettre à 2046" className="memory-panel">
          <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) void send() }}>
            <fieldset>
              <legend>Une promesse, si vous voulez</legend>
              {actionCards().map((a) => (
                <label key={a.id} className="switch">
                  <input type="radio" name="card" checked={card === a.id} onChange={() => setCard(a.id)} />
                  <span><strong>{a.title}.</strong> {a.text}</span>
                </label>
              ))}
            </fieldset>
            <label htmlFor="letter">Ici, personne ne vous aide. La lettre reste sur cet appareil.</label>
            <textarea id="letter" maxLength={LETTER_MAX} rows={5} value={text} onChange={(e) => setText(e.target.value)} />
            <p className="counter" aria-live="polite">{text.length} / {LETTER_MAX}</p>
            <label htmlFor="letter-name">Signature (facultatif)</label>
            <input id="letter-name" maxLength={NAME_MAX} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
            <Button variant="primary" type="submit" disabled={!text.trim()}>{UI.sendLetter}</Button>
          </form>
        </Panel>
      )}
      {stage === 'done' && p.letter && (
        <Panel title="100 % humain" className="memory-panel">
          <p className="wish">« {p.letter.text} »</p>
          {p.letter.name && <p>{p.letter.name}</p>}
          <p>Tamponné le {new Date(p.letter.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}. Ouverture en 2046.</p>
        </Panel>
      )}
    </div>
  )
}
