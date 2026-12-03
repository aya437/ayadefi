import { navigate } from '../core/router'
import { expo, memoryRooms } from '../content/rooms'
import { Button } from '../kit'

export function Credits() {
  return (
    <main className="page">
      <h1>Crédits et sources</h1>
      <p>Dernier Croissant, réalisé pendant la vingtième Nuit de l’Info, du 3 au 4 décembre 2026. Le musée, les sons et les formes 3D sont générés par le code.</p>
      <h2>Sources des archives</h2>
      <p>Chaque cartel marqué « Archives » s’appuie sur une source publique. Les dates et les chiffres ont été vérifiés pendant la nuit.</p>
      <ul>
        {memoryRooms().filter((r) => r.sources.length).map((r) => (
          <li key={r.id}>
            <strong>{r.title}</strong> :{' '}
            {r.sources.map((s, i) => <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></span>)}
          </li>
        ))}
        {expo.filter((c) => c.source).map((c) => <li key={c.id}><strong>{c.title}</strong> : <a href={c.source!.url} target="_blank" rel="noreferrer">{c.source!.title}</a></li>)}
      </ul>
      <h2>Ce qui est inventé</h2>
      <p>Tout ce qui se passe après 2026 est une fiction, marquée « Souvenir de 2046 ». Selma, l’inspecteur Turing-46, l’ampoule de 20 W et le musée lui-même sont inventés. Aucune citation n’est attribuée à une personne réelle.</p>
      <h2>Voix</h2>
      <p>Les voix de Selma et de l’inspecteur sont enregistrées ou synthétisées pour ce site. Aucune voix de personne réelle n’a été imitée.</p>
      <h2>Intelligence artificielle</h2>
      <p>Le Salon de la Roulette et le Poste de Contrôle peuvent utiliser l’API Claude d’Anthropic. Ce que vous y écrivez est envoyé à ce service pour la réponse du personnage, et n’est pas conservé. N’y écrivez pas d’informations personnelles. Sans service, une version écrite à l’avance prend le relais (« mode hors ligne »). La lettre de la chambre forte, elle, n’est jamais envoyée : elle reste sur votre appareil.</p>
      <h2>Polices</h2>
      <p>Young Serif (Bastien Sozeau) et Atkinson Hyperlegible (Braille Institute), sous licence SIL Open Font.</p>
      <Button onClick={() => navigate('/')}>Retour au musée</Button>
    </main>
  )
}
