// Pointer, wheel, touch and keyboard for the camera. Drag = look, wheel or swipe = walk along the path,
// ↑ forward, ↓ back, ← → turn the head. Never when a field or a dialog has focus.
import { useEffect } from 'react'
import { addLook, scrub } from './CameraRig'
import { stationOf, useCamera } from './store'

const busy = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('input, textarea, select, [role="dialog"], .no-walk')

export function forward() {
  const { shotlist, station, walk } = useCamera.getState()
  if (walk) return
  const to = stationOf(shotlist, station)?.next[0]?.to
  if (to) useCamera.getState().goTo(to)
}
export function back() {
  const { previous, walk } = useCamera.getState()
  if (!walk && previous) useCamera.getState().goTo(previous)
}

export function useCameraInput(target: HTMLElement | null, enabled = true) {
  useEffect(() => {
    if (!enabled || !target) return
    let drag: { x: number; y: number; id: number } | null = null
    let touchY: number | null = null
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || busy(e.target)) return
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId }
      if (e.pointerType === 'touch') touchY = e.clientY
    }
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag.x = e.clientX
      drag.y = e.clientY
      if (e.pointerType === 'touch' && touchY !== null && Math.abs(dy) > Math.abs(dx) * 1.2) {
        scrub(-dy * 0.012)
        return
      }
      addLook(-dx * 0.12, -dy * 0.08)
    }
    const up = () => {
      drag = null
      touchY = null
    }
    const wheel = (e: WheelEvent) => {
      if (busy(e.target)) return
      e.preventDefault()
      const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      scrub(Math.max(-1, Math.min(1, px * 0.004)))
    }
    const key = (e: KeyboardEvent) => {
      if (busy(e.target) || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowUp') forward()
      else if (e.key === 'ArrowDown') back()
      else if (e.key === 'ArrowLeft') addLook(12, 0)
      else if (e.key === 'ArrowRight') addLook(-12, 0)
      else return
      e.preventDefault()
    }
    target.addEventListener('pointerdown', down)
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    target.addEventListener('wheel', wheel, { passive: false })
    addEventListener('keydown', key)
    return () => {
      target.removeEventListener('pointerdown', down)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', up)
      removeEventListener('pointercancel', up)
      target.removeEventListener('wheel', wheel)
      removeEventListener('keydown', key)
    }
  }, [target, enabled])
}
