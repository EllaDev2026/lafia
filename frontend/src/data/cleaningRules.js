// Les vérifications demandées par le cahier des charges (partie « Normalization »).
export const CLEANING_RULES = [
  { id: 'duplicate', title: 'Lignes répétées', example: 'Le même examen est écrit deux fois.', action: 'On en garde une seule.' },
  { id: 'missing', title: 'Cases vides ou illisibles', example: 'Un examen n’a pas de résultat.', action: 'On retire la ligne si l’information est indispensable.' },
  { id: 'date', title: 'Dates impossibles', example: 'Le 30 février.', action: 'On retire la ligne. Une date de fin fausse est seulement effacée.' },
  { id: 'unit', title: 'Mauvaises unités', example: 'Un taux de sucre noté en kilos.', action: 'On convertit si c’est possible, sinon on retire la ligne.' },
  { id: 'drug', title: 'Noms de médicaments', example: 'Le même médicament a plusieurs noms.', action: 'On utilise un seul nom, le nom générique.' },
  { id: 'unknown', title: 'Patients inconnus', example: 'Un examen appartient à quelqu’un qui n’est pas dans la liste.', action: 'On retire la ligne.' },
];
