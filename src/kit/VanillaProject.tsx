// For teams who prefer plain JavaScript: mount(element, ctx) returns a cleanup function.
import { useEffect, useRef } from 'react'
import type { RoomContext } from '../core/roomContext'

export type VanillaMount = (el: HTMLElement, ctx: RoomContext) => () => void

export function VanillaProject({ mount, ctx, className }: { mount: VanillaMount; ctx: RoomContext; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const ctxRef = useRef(ctx)
  ctxRef.current = ctx
  useEffect(() => {
    // the ctx object passed to mount always reads the latest values
    const live = new Proxy({} as RoomContext, { get: (_, k) => ctxRef.current[k as keyof RoomContext] })
    return mount(ref.current!, live)
  }, [mount])
  return <div ref={ref} className={className} />
}
