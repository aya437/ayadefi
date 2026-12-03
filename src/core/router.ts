// Tiny history router: every room has its own address and the back button works.
import { useSyncExternalStore } from 'react'
import type { RoomId } from './progress'

export type Route =
  | { name: 'map' }
  | { name: 'room'; room: RoomId }
  | { name: 'plan' }
  | { name: 'credits' }
  | { name: 'dev' }
  | { name: 'dev-kit' }
  | { name: 'dev-room'; room: RoomId }
  | { name: 'not-found' }

export function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/') return { name: 'map' }
  if (path === '/plan') return { name: 'plan' }
  if (path === '/credits') return { name: 'credits' }
  if (path === '/dev') return { name: 'dev' }
  if (path === '/dev/kit') return { name: 'dev-kit' }
  let m = path.match(/^\/(salle|passe|futur)\/([123])$/)
  if (m) return { name: 'room', room: `${m[1]}-${m[2]}` as RoomId }
  m = path.match(/^\/dev\/salle\/([123])$/)
  if (m) return { name: 'dev-room', room: `salle-${m[1]}` as RoomId }
  return { name: 'not-found' }
}

export const roomPath = (id: RoomId) => `/${id.replace('-', '/')}`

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
