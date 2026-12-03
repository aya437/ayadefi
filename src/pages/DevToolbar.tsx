// Toolbar of /dev/salle/N: level, value 0 or 1, quiz test, reset. Uses separate saved data.
import type { Level, TrialId } from '../core/progress'
import { useProgress } from '../core/store'
import { useUi } from '../core/ui'
import { navigate } from '../core/router'

export function DevToolbar({ room }: { room: TrialId }) {
  const p = useProgress((s) => s.p)
  return (
    <div className="dev-toolbar no-glitch" role="toolbar" aria-label="Outils de développement">
      <strong>DEV {room}</strong>
      <label>Niveau
        <select value={p.level ?? 'moyen'} onChange={(e) => useProgress.getState().setLevel(e.target.value as Level)}>
          <option value="facile">facile</option><option value="moyen">moyen</option><option value="difficile">difficile</option>
        </select>
      </label>
      <span>valeur = {p.values[room]}</span>
      <button type="button" onClick={() => useProgress.getState().devSetValue(room, 0)}>Mettre à 0</button>
      <button type="button" onClick={() => useProgress.getState().devSetValue(room, 1)}>Mettre à 1</button>
      <button type="button" onClick={() => useUi.getState().set({ quizFor: room })}>Tester le quiz</button>
      <button type="button" onClick={() => useProgress.getState().restart()}>Réinitialiser</button>
      {(['salle-1', 'salle-2', 'salle-3'] as TrialId[]).filter((r) => r !== room).map((r) => (
        <button key={r} type="button" onClick={() => navigate(`/dev/salle/${r.slice(-1)}`)}>{r}</button>
      ))}
    </div>
  )
}
