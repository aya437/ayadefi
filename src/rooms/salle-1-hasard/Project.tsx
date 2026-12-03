import { useState } from 'react'
import { Button, Panel } from '../../kit'
import { cards } from '../../content/cards'
import type { CroupierOutput } from '../../core/aiSchema'
import type { ProjectProps } from '../../kit'

// Small working example: one card, one bet, then complete(). Replace it with the real game.
export default function Project({ ctx }: ProjectProps) {
  const [card] = useState(() => cards[Math.floor(Math.random() * cards.length)])
  const [truthful] = useState(() => Math.random() < 0.5)
  const [story, setStory] = useState<CroupierOutput | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const deal = async () => {
    setStory(await ctx.askAI<CroupierOutput>('croupier', { cardId: card.id, truthful, history: [] }))
  }
  const bet = (sayTrue: boolean, certainty: number) => {
    const ok = sayTrue === truthful
    setResult(`${ok ? 'Gagné' : 'Perdu'} : ${ok ? '+' : '−'}${certainty} éclat${certainty > 1 ? 's' : ''}. ${story?.explain ?? ''}`)
    void ctx.speak(ok ? 's1-3' : 's1-4')
  }

  return (
    <Panel title="Exemple : une carte" className="room-project">
      {!story && <Button variant="primary" onClick={deal}>Distribuer une carte</Button>}
      {story && (
        <>
          <p className="room-project__card"><strong>{card.title}.</strong> {story.story}</p>
          <p className="room-project__remark">{story.remark}</p>
          {!result ? (
            <div className="room-project__row">
              {[1, 2, 3].map((c) => <Button key={`v${c}`} onClick={() => bet(true, c)}>Vrai, je mise {c}</Button>)}
              {[1, 2, 3].map((c) => <Button key={`b${c}`} onClick={() => bet(false, c)}>Bluff, je mise {c}</Button>)}
            </div>
          ) : (
            <>
              <p>{result}</p>
              <Button variant="primary" onClick={() => ctx.complete()}>Terminer l’épreuve</Button>
            </>
          )}
        </>
      )}
    </Panel>
  )
}
