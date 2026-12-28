const PATIENT = 'patient_id CHAR(20) CHARACTER SET ascii NOT NULL';

// Aucune colonne ne contient un vrai nom, une vraie adresse ou un vrai numéro.
export const TABLES = {
  patients: `${PATIENT} PRIMARY KEY, name_id CHAR(20), address_id CHAR(20), ssn_id CHAR(20), licence_id CHAR(20), passport_id CHAR(20),
    birth_date DATE NOT NULL, adult_on DATE NOT NULL, death_date DATE, gender VARCHAR(20)`,
  conditions: `${PATIENT}, code VARCHAR(20) NOT NULL, label VARCHAR(255) NOT NULL, start_date DATE NOT NULL, stop_date DATE`,
  medications: `${PATIENT}, drug VARCHAR(190) NOT NULL, product VARCHAR(255) NOT NULL, rx_code VARCHAR(20), start_date DATE NOT NULL, stop_date DATE`,
  observations: `${PATIENT}, code VARCHAR(20) NOT NULL, label VARCHAR(255) NOT NULL, obs_date DATE NOT NULL, value_num DOUBLE, value_text VARCHAR(255), unit VARCHAR(40)`,
  drug_ingredients: 'ingredient VARCHAR(190) NOT NULL, drug VARCHAR(190) NOT NULL, PRIMARY KEY (ingredient, drug)',
  catalog: 'kind VARCHAR(12) NOT NULL, code VARCHAR(190) NOT NULL, label VARCHAR(255) NOT NULL, unit VARCHAR(40), PRIMARY KEY (kind, code)',
  file_counts: 'file VARCHAR(20) PRIMARY KEY, rows_read INT NOT NULL, rows_kept INT NOT NULL',
  rule_counts: 'file VARCHAR(20) NOT NULL, rule VARCHAR(30) NOT NULL, total INT NOT NULL, PRIMARY KEY (file, rule)',
  rejections: 'file VARCHAR(20) NOT NULL, line INT NOT NULL, rule VARCHAR(30) NOT NULL, detail VARCHAR(100) NOT NULL',
  run_info: 'id CHAR(36) NOT NULL, finished_at DATETIME NOT NULL',
  released_queries: 'id INT AUTO_INCREMENT PRIMARY KEY, query JSON NOT NULL',
};

// Créés après le chargement : c'est beaucoup plus rapide.
export const INDEXES = [
  ['conditions', '(code, patient_id)'],
  ['medications', '(drug, patient_id, start_date)'],
  ['observations', '(code, patient_id, obs_date, value_num, unit)'],
];
