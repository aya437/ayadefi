import { navigate } from '../core/router'
import { rooms, hallCases } from '../content/rooms'
import { ROOMS } from '../core/progress'
import { Button } from '../kit'

export function Credits() {
  return (
    <main className="page">
      <h1>Crédits et sources</h1>
      <p>Dernier Croissant, réalisé pendant la Nuit de l’Info 2026. Le musée, les sons et les formes 3D sont générés par le code.</p>
      <h2>Sources des souvenirs réels</h2>
      <ul>
        {ROOMS.filter((id) => rooms[id].sources.length).map((id) => (
          <li key={id}><strong>{rooms[id].title}</strong> : {rooms[id].sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.title}</a>).reduce<React.ReactNode[]>((a, x, i) => (i ? [...a, ' · ', x] : [x]), [])}</li>
        ))}
        {hallCases.map((c) => <li key={c.id}><strong>{c.title}</strong> : <a href={c.source.url} target="_blank" rel="noreferrer">{c.source.title}</a></li>)}
      </ul>
      <h2>Voix</h2>
      <p>Les voix de Lune, de l’inspecteur Quartier, de l’audioguide et des témoins inventés (Inès, Yanis, l’enfant) sont des voix de synthèse générées par IA. Aucune voix de personne réelle n’a été imitée.</p>
      <h2>Intelligence artificielle</h2>
      <p>Les salles 1 et 2 utilisent l’API Claude d’Anthropic quand elle est disponible. Vos réponses sont envoyées à ce service pour générer la suite du jeu et ne sont pas conservées. N’y écrivez pas d’informations personnelles. Sans service, une version scénarisée prend le relais (« mode hors ligne »).</p>
      <h2>Polices</h2>
      <p>Young Serif (Bastien Sozeau) et Atkinson Hyperlegible (Braille Institute), sous licence SIL Open Font.</p>
      <h2>Ce qui est imaginé</h2>
      <p>Les salles marquées « Imaginé », le Veilleur et ses mesures sont des inventions. Les salles marquées « Réel » s’appuient sur les sources ci-dessus.</p>
      <Button onClick={() => navigate('/')}>Retour au musée</Button>
    </main>
  )
}
