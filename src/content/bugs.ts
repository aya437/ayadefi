// The seven deliberate incoherences ("Bug dans la matrice"). All explained by the ending. See docs/BUGS-MATRICE.md.
export interface MatrixBug {
  id: string
  title: string
  hint: string
  /** shown once the visitor marks it as found */
  found: string
}

export const bugs: MatrixBug[] = [
  { id: 'plaque-arrivee', title: 'La plaque de la billetterie', hint: 'Regardez ce qui est gravé à la billetterie du grand hall.', found: 'Votre heure d’arrivée y était gravée avant que vous n’arriviez. Quelqu’un vous attendait.' },
  { id: 'nos-souvenirs', title: '« Nos » souvenirs', hint: 'Réécoutez la première phrase de Lune sur le plan.', found: 'Lune a dit « nos souvenirs », puis s’est corrigée. Ce sont bien les siens.' },
  { id: 'portraits', title: 'Les portraits', hint: 'Dans le grand hall, regardez les tableaux accrochés.', found: 'Tous les portraits sont tournés vers le mur. Le musée cache des visages.' },
  { id: 'visiteur', title: 'Le visiteur silencieux', hint: 'Une même silhouette, avec une écharpe ambre.', found: 'Le même visiteur, dans la même pose, est dans chaque salle. Comme un souvenir répété.' },
  { id: 'horloge', title: 'L’horloge du hall', hint: 'Elle est accrochée au fond du grand hall. Observez son aiguille.', found: 'L’aiguille tourne à l’envers. Ici, le temps remonte.' },
  { id: 'croissant', title: 'Le croissant sous vitrine', hint: 'Revenez le voir à votre prochaine visite.', found: 'Il lui manque une bouchée de plus à chaque visite. Qui le mange ?' },
  { id: 'livre-or', title: 'Le livre d’or', hint: 'Lisez la petite plaque posée sur le livre d’or.', found: 'Inventaire mis à jour en 2049 : après 2046. Ce musée vient de plus loin que vous.' },
]
