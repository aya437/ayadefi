// Tiny history router: every room has its own address and the back button works.
import { useSyncExternalStore } from 'react'
import type { MemoryId, RoomId } from './progress'

/** Public addresses of the memory rooms (DIRECTION §2). */
export const MEMORY_SLUGS: Record<MemoryId, string> = {
  'passe-1': 'hasards-heureux',
  'futur-1': 'vie-connectee',
  'passe-2': 'piece-vide',
  'futur-2': 'vingt-watts',
  'passe-3': 'chaise-2100',
  'futur-3': 'chambre-forte',
}
const BY_SLUG = Object.fromEntries(Object.entries(MEMORY_SLUGS).map(([id, slug]) => [slug, id])) as Record<string, MemoryId>

export type Route =
  | { name: 'map' }
  | { name: 'room'; room: RoomId }
  /** an old address (/passe/N, /futur/N): replaced by the new one */
  | { name: 'redirect'; to: string }
  | { name: 'plan' }
  | { name: 'credits' }
  | { name: 'dev' }
  | { name: 'dev-kit' }
  | { name: 'dev-parts' }
  | { name: 'dev-camera'; space: string }
  | { name: 'dev-room'; room: RoomId }
  | { name: 'not-found' }

export function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { name: 'map' }
  if (path === '/plan') return { name: 'plan' }
  if (path === '/credits') return { name: 'credits' }
  if (path === '/dev') return { name: 'dev' }
  if (path === '/dev/kit') return { name: 'dev-kit' }
  if (path === '/dev/kit/parts') return { name: 'dev-parts' }
  if (path === '/dev/atmosphere') return { name: 'dev-camera', space: 'atmosphere' }
  if (path === '/dev/nerve') return { name: 'dev-camera', space: 'atmosphere-nerve' }
  const cam = path.match(/^\/dev\/camera\/([a-z0-9-]+)$/)
  if (cam) return { name: 'dev-camera', space: cam[1] }
  let m = path.match(/^\/salle\/([123])$/)
  if (m) return { name: 'room', room: `salle-${m[1]}` as RoomId }
  m = path.match(/^\/memoire\/([a-z0-9-]+)$/)
  if (m && BY_SLUG[m[1]]) return { name: 'room', room: BY_SLUG[m[1]] }
  m = path.match(/^\/(passe|futur)\/([123])$/)
  if (m) return { name: 'redirect', to: roomPath(`${m[1]}-${m[2]}` as MemoryId) }
  m = path.match(/^\/dev\/salle\/([123])$/)
  if (m) return { name: 'dev-room', room: `salle-${m[1]}` as RoomId }
  return { name: 'not-found' }
}

export const roomPath = (id: RoomId) =>
  id.startsWith('salle') ? `/salle/${id.slice(-1)}` : `/memoire/${MEMORY_SLUGS[id as MemoryId]}`

const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())
if (typeof window !== 'undefined') window.addEventListener('popstate', notify)

/** Keeps ?jury=1 while navigating. */
function withKeptParams(path: string) {
  const jury = new URLSearchParams(location.search).get('jury')
  return jury === '1' && !path.includes('?') ? `${path}?jury=1` : path
}

export function navigate(path: string, opts: { replace?: boolean } = {}) {
  const url = withKeptParams(path)
  if (url === location.pathname + location.search) return
  if (opts.replace) history.replaceState(null, '', url)
  else history.pushState(null, '', url)
  notify()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useRoute(): Route {
  const path = useSyncExternalStore(subscribe, () => location.pathname, () => '/')
  return parseRoute(path)
}

export const searchParam = (name: string) => new URLSearchParams(location.search).get(name)
