// Real HTML buttons pinned to 3D points. The DOM layer registers elements, the projector moves them each frame.
// Cheaper and more accessible than one React root per label.
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

interface Anchor {
  pos: THREE.Vector3
  el: HTMLElement
}
const anchors = new Map<string, Anchor>()
const v = new THREE.Vector3()

/** Inside the canvas, once. */
export function AnchorProjector() {
  const { camera, size } = useThree()
  useFrame(() => {
    anchors.forEach(({ pos, el }) => {
      v.copy(pos).project(camera)
      const visible = v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.15 && Math.abs(v.y) < 1.15
      el.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) return
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
    })
  })
  return null
}

/** An HTML element pinned to a 3D point. Children are real buttons. */
export function Anchored({ id, position, children, className = '' }: { id: string; position: [number, number, number]; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [x, y, z] = position
  useEffect(() => {
    const el = ref.current!
    anchors.set(id, { pos: new THREE.Vector3(x, y, z), el })
    return () => {
      anchors.delete(id)
    }
  }, [id, x, y, z])
  return (
    <div ref={ref} className={`anchor ${className}`} style={{ visibility: 'hidden' }}>
      {children}
    </div>
  )
}
