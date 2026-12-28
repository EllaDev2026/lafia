// Toutes les règles de nettoyage. `group` relie la règle à une carte de l'écran « Nettoyage ».
export const RULES = {
  duplicate: { group: 'duplicate', action: 'rejected', text: 'Ligne identique à une ligne déjà lue.' },
  patient_repeated: { group: 'duplicate', action: 'rejected', text: 'Ce patient est déjà dans la liste, avec d’autres informations.' },
  missing: { group: 'missing', action: 'rejected', text: 'Une information indispensable est vide.' },
  unreadable: { group: 'missing', action: 'rejected', text: 'La ligne ou la valeur est illisible.' },
  date_invalid: { group: 'date', action: 'rejected', text: 'La date n’existe pas ou n’est pas au format AAAA-MM-JJ.' },
  date_future: { group: 'date', action: 'rejected', text: 'La date est dans le futur.' },
  before_birth: { group: 'date', action: 'rejected', text: 'La date est avant la naissance du patient.' },
  end_erased: { group: 'date', action: 'corrected', text: 'La date de fin est fausse ou avant le début : elle est effacée, la ligne est gardée.' },
  after_death: { group: 'date', action: 'flagged', text: 'La date est après le décès : la ligne est gardée (certificat, bilan) et comptée.' },
  date_format: { group: 'date', action: 'reformatted', text: 'L’heure est retirée pour avoir un seul format de date.' },
  unit_unknown: { group: 'unit', action: 'rejected', text: 'L’unité ne correspond pas à cet examen et ne peut pas être convertie.' },
  value_impossible: { group: 'unit', action: 'rejected', text: 'La valeur est impossible pour cet examen.' },
  unit_corrected: { group: 'unit', action: 'corrected', text: 'La valeur est ramenée à l’unité de référence de l’examen.' },
  signal_removed: { group: 'private', action: 'corrected', text: 'L’image ou le tracé du cœur est retiré : il pourrait identifier le patient. La ligne est gardée.' },
  drug_name: { group: 'drug', action: 'corrected', text: 'Le nom est remplacé par le nom générique.' },
  unknown_patient: { group: 'unknown', action: 'rejected', text: 'Le patient n’est pas dans patients.csv.' },
};
