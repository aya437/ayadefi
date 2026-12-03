// The one dialogue box: subtitles with the speaker's name. Every line can be skipped.
import { useEffect } from 'react'
import { skipLine } from '../core/speak'
import { useUi } from '../core/ui'
import { forgetText } from './glitch'

export function Dialogue() {
  const sub = useUi((s) => s.subtitle)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && useUi.getState().subtitle) skipLine()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
  if (!sub) return null
  return (
    <div className="k-dialogue" role="status" aria-live="polite" key={sub.key}>
      <span className="k-dialogue__who">{sub.speaker}</span>
      {sub.broken ? (
        <p className="k-dialogue__text is-broken" aria-label={sub.text}>
          <span aria-hidden="true">{forgetText(sub.text, 0.2, sub.text.length)}</span>
        </p>
      ) : (
        <p className="k-dialogue__text">{sub.text}</p>
      )}
      <button type="button" className="k-dialogue__skip" onClick={skipLine}>
        Passer
      </button>
    </div>
  )
}
