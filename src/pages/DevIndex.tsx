import { navigate } from '../core/router'

const link = (href: string, label: string) => (
  <li><a href={href} onClick={(e) => { e.preventDefault(); navigate(href) }}>{label}</a> <code>{href}</code></li>
)

export default function DevIndex() {
  return (
    <main className="page">
      <h1>Pages d’équipe</h1>
      <ul>
        {link('/dev/kit', 'Le kit, en direct')}
        {link('/dev/salle/1', 'Salle 1 seule (équipe 1)')}
        {link('/dev/salle/2', 'Salle 2 seule (équipe 2)')}
        {link('/dev/salle/3', 'Salle 3 seule (équipe 3)')}
        {link('/?jury=1', 'Mode jury : toutes les portes ouvertes')}
        {link('/plan', 'Le musée sans 3D')}
      </ul>
      <p>Les pages /dev utilisent une progression enregistrée à part.</p>
    </main>
  )
}
