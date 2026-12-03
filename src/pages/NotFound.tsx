import { navigate } from '../core/router'
import { Button, MoonIcon } from '../kit'

// 404, casino style: « Rien ne va plus ».
export function NotFound() {
  return (
    <main className="page page--center">
      <MoonIcon phase={0.05} size={64} />
      <h1>Rien ne va plus.</h1>
      <p>Cette salle n’existe pas. Ou plus.</p>
      <Button variant="primary" onClick={() => navigate('/')}>Retour au hall</Button>
    </main>
  )
}
