// Protections demandées par le cahier des charges (parties « Privacy » et « Query API »).
export const PROTECTIONS = [
  { id: 'name', field: 'Nom', result: 'Remplacé par un faux' },
  { id: 'address', field: 'Adresse', result: 'Remplacée par une fausse' },
  { id: 'numbers', field: 'Numéros d’identité', result: 'Remplacés par des faux' },
  { id: 'patient', field: 'Numéro du patient', result: 'Remplacé par un faux, le même dans les 4 fichiers' },
  { id: 'dates', field: 'Dates', result: 'Décalées, du même nombre de jours pour un patient' },
  { id: 'images', field: 'Images et tracés du cœur', result: 'Retirés' },
];

export const PRIVACY_QUESTIONS = [
  { id: 'stable', title: 'Pourquoi garder le même faux numéro partout ?', text: 'Pour relier les maladies, les médicaments et les examens d’une même personne, sans savoir qui elle est.' },
  { id: 'min', title: 'Pourquoi refuser sous 10 patients ?', text: 'Un tout petit groupe peut permettre de deviner qui est la personne.' },
  { id: 'diff', title: 'Et si quelqu’un compare plusieurs réponses ?', text: 'Si une question donne 25 patients et une question presque identique en donne 24, la différence désigne une seule personne. LAFIA garde donc la liste des questions posées et refuse celles qui sont trop proches.' },
];
