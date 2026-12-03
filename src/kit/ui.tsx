// Interface parts. They look like museum signage: plaques, labels, tickets. Not an app dashboard.
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { useUi } from '../core/ui'
import { crescentPath } from './crescent'
import { forgetText } from './glitch'

/** A real button. Variants: plain (outlined brass), primary (amber: something to do), quiet (text). */
export function Button({ variant = 'plain', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'plain' | 'primary' | 'quiet' }) {
  return <button type="button" className={`k-btn k-btn--${variant} ${className}`} {...p} />
}

/** A dark panel with a brass edge, like a museum info stand. */
export function Panel({ title, children, className = '', onClose, labelledBy }: { title?: ReactNode; children: ReactNode; className?: string; onClose?: () => void; labelledBy?: string }) {
  return (
    <section className={`k-panel ${className}`} aria-labelledby={labelledBy}>
      {(title || onClose) && (
        <header className="k-panel__head">
          {title && <h2 id={labelledBy} className="k-panel__title">{title}</h2>}
          {onClose && (
            <Button variant="quiet" className="k-panel__close" onClick={onClose} aria-label="Fermer">
              Fermer
            </Button>
          )}
        </header>
      )}
      {children}
    </section>
  )
}

/** Small museum label: « Réel », « Imaginé », dates, room numbers. */
export function Label({ children, tone = 'brass' }: { children: ReactNode; tone?: 'brass' | 'amber' | 'grey' | 'accent' }) {
  return <span className={`k-label k-label--${tone}`}>{children}</span>
}

/** The crescent as an icon. Same drawing as the 3D one. */
export function MoonIcon({ phase = 0.22, size = 24, title }: { phase?: number; size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {phase < 0.98 && <circle cx="50" cy="50" r="46" fill="currentColor" opacity="0.08" />}
      <path d={crescentPath(phase)} fill="currentColor" />
    </svg>
  )
}

/** The moon is the progress bar. */
export function MoonProgress({ phase, label }: { phase: number; label: string }) {
  return (
    <div className="k-moon" role="img" aria-label={label}>
      <MoonIcon phase={phase} size={40} />
    </div>
  )
}

/** Countdown. Calls onEnd once. Hidden when `seconds` is null. */
export function Timer({ seconds, onEnd, resetKey }: { seconds: number | null; onEnd: () => void; resetKey: unknown }) {
  const [left, setLeft] = useState(seconds ?? 0)
  useEffect(() => {
    if (seconds === null) return
    setLeft(seconds)
    const t0 = Date.now()
    const id = setInterval(() => {
      const l = Math.max(0, seconds - Math.floor((Date.now() - t0) / 1000))
      setLeft(l)
      if (l === 0) {
        clearInterval(id)
        onEnd()
      }
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, resetKey])
  if (seconds === null) return null
  return (
    <div className="k-timer" role="timer" aria-live="off">
      <span className="k-timer__bar" style={{ transform: `scaleX(${left / seconds})` }} />
      <span className="k-timer__text">{left} s</span>
    </div>
  )
}

/** Text that forgets letters with the global glitch. Screen readers always get the real text. */
export function MemoryText({ text, as: Tag = 'span', className }: { text: string; as?: 'span' | 'h1' | 'h2' | 'p'; className?: string }) {
  const g = useUi((s) => s.glitch)
  const k = g && g.scene !== 'alerte' ? g.intensity : 0
  if (!k) return <Tag className={className}>{text}</Tag>
  return (
    <Tag className={className} aria-label={text}>
      <span aria-hidden="true">{forgetText(text, k, text.length)}</span>
    </Tag>
  )
}

/** A ticket-shaped card (notebook pages, memory cards). */
export function Ticket({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`k-ticket ${className}`}>{children}</div>
}
