// Informations tirées du cahier des charges Dumroo (Problem 3).
// Rien n'est inventé.

export const FILES = [
  { id: 'patients', name: 'patients.csv', label: 'Patients', expectedRows: 3539, purpose: 'Une ligne par patient : qui est la personne.', link: 'La colonne Id identifie chaque patient.', content: 'Nom, date de naissance, adresse, numéros d’identité' },
  { id: 'conditions', name: 'conditions.csv', label: 'Diagnostics', expectedRows: 35874, purpose: 'Les maladies constatées, comme le diabète.', link: 'La colonne PATIENT renvoie au fichier Patients.', content: 'Maladies, codes SNOMED, dates de début et de fin' },
  { id: 'medications', name: 'medications.csv', label: 'Prescriptions', expectedRows: 371210, purpose: 'Les médicaments prescrits, comme la metformine.', link: 'La colonne PATIENT renvoie au fichier Patients.', content: 'Médicaments, codes RxNorm, dates de début et de fin' },
  { id: 'observations', name: 'observations.csv', label: 'Observations', expectedRows: 1480409, purpose: 'Les examens et les mesures, comme le test HbA1c.', link: 'La colonne PATIENT renvoie au fichier Patients.', content: 'Examens et mesures, codes LOINC, valeurs, unités' },
];

export const MIN_COHORT_SIZE = 10;

export const RESEARCH_QUESTION =
  'How many patients aged 18 or over when they started metformin, with type 2 diabetes, had at least one HbA1c above 5.7% after their first metformin date?';

// Traduction de travail : la version anglaise du sujet fait foi.
export const RESEARCH_QUESTION_FR =
  'Combien de patients atteints de diabète de type 2, âgés de 18 ans ou plus au début de la metformine, ont eu au moins une HbA1c supérieure à 5,7 % après leur première date de metformine ?';

export const QUESTION_CRITERIA = [
  { id: 'diabetes', title: 'Il a un diabète', detail: 'Code 44054006, à n’importe quelle date.' },
  { id: 'metformin', title: 'Il prend de la metformine', detail: 'On retient la toute première date de début.' },
  { id: 'age', title: 'Il avait 18 ans ou plus', detail: 'À la première date de metformine.' },
  { id: 'hba1c', title: 'Son examen HbA1c dépasse 5,7 %', detail: 'Code 4548-4. Exactement 5,7 % ne compte pas.' },
];

// Seulement les codes cités par le cahier des charges. Le serveur fournira la liste complète.
export const CODE_CATALOG = {
  diagnosis: [
    { code: '44054006', label: 'Diabète', phrase: 'ont un diabète' },
  ],
  medication: [
    { code: 'metformin', label: 'Metformine', phrase: 'prennent de la metformine' },
  ],
  lab: [
    { code: '4548-4', label: 'HbA1c', unit: '%' },
  ],
};

export const OPERATORS = [
  { value: 'gt', symbol: '>', label: 'supérieur à' },
  { value: 'gte', symbol: '≥', label: 'supérieur ou égal à' },
  { value: 'lt', symbol: '<', label: 'inférieur à' },
  { value: 'lte', symbol: '≤', label: 'inférieur ou égal à' },
  { value: 'eq', symbol: '=', label: 'égal à' },
];
