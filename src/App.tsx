import { lazy, Suspense, useEffect } from 'react'
import { SPACES, type SpaceId } from './museum/spaces'
import { navigate, useRoute } from './core/router'
import { useSettings } from './core/store'
import { Museum } from './museum/Museum'
import { PlanPage } from './pages/PlanPage'
import { NotFound } from './pages/NotFound'
import { Credits } from './pages/Credits'
import { useUi } from './core/ui'

const DevKit = lazy(() => import('./pages/DevKit'))
const Studio = lazy(() => import('./pages/Studio'))
const DevIndex = lazy(() => import('./pages/DevIndex'))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
const webgl = typeof document !== 'undefined' && hasWebGL()

export default function App() {
  const route = useRoute()
  const textSize = useSettings((s) => s.textSize)
  const reducedMotion = useSettings((s) => s.reducedMotion)
  const announceText = useUi((s) => s.announce)
  useEffect(() => {
    document.documentElement.style.fontSize = `${textSize * 100}%`
    document.documentElement.classList.toggle('reduced-motion', reducedMotion)
  }, [textSize, reducedMotion])
  // no WebGL: the complete museum as a clear HTML page
  useEffect(() => {
    if (!webgl && (route.name === 'map' || route.name === 'room')) navigate('/plan', { replace: true })
  }, [route.name])
  // old addresses of the first story
  const redirect = route.name === 'redirect' ? route.to : null
  useEffect(() => {
    if (redirect) navigate(redirect, { replace: true })
  }, [redirect])

  let page
  switch (route.name) {
    case 'map':
      page = <Museum room={null} />
      break
    case 'room':
      page = <Museum room={route.room} />
      break
    case 'dev-room':
      page = <Museum room={route.room} dev />
      break
    case 'plan':
      page = <PlanPage />
      break
    case 'credits':
      page = <Credits />
      break
    case 'dev-kit':
      page = <Studio space="kit" />
      break
    case 'dev-parts':
      page = <DevKit />
      break
    case 'dev-camera':
      page = route.space === 'atmosphere-nerve' ? <Studio space="atmosphere" nerve /> : route.space in SPACES ? <Studio space={route.space as SpaceId} tools={route.space !== 'atmosphere' || !!new URLSearchParams(location.search).get('tools')} /> : <NotFound />
      break
    case 'dev':
      page = <DevIndex />
      break
    case 'redirect':
      page = null
      break
    default:
      page = <NotFound />
  }
  return (
    <>
      <Suspense fallback={<p className="loading">Chargement…</p>}>{page}</Suspense>
      <div className="sr-only" role="status" aria-live="polite">{announceText}</div>
    </>
  )
}
