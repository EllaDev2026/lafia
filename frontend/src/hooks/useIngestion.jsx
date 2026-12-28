import { createContext, useContext, useMemo, useState } from 'react';
import { FILES } from '../data/specification.js';
import { checkFile, findExpectedFile } from '../utils/files.js';

// Etats d'un fichier : empty | selected | invalid. Le contenu est lu par le serveur.
const emptyEntries = () => Object.fromEntries(FILES.map((file) => [file.id, { status: 'empty' }]));

const IngestionContext = createContext(null);
export const useIngestion = () => useContext(IngestionContext);

/** Placé au-dessus des pages : la sélection survit à la navigation. */
export function IngestionProvider({ children }) {
  const [entries, setEntries] = useState(emptyEntries);
  const [unmatched, setUnmatched] = useState([]); // fichiers qui ne font pas partie des quatre

  const value = useMemo(() => {
    const setEntry = (id, file, problem) => setEntries((all) => ({
      ...all,
      [id]: { status: problem ? 'invalid' : 'selected', file, problem },
    }));

    return {
      entries,
      unmatched,
      readyCount: Object.values(entries).filter((entry) => entry.status === 'selected').length,
      selectOne: (id, file) => setEntry(id, file, checkFile(file, FILES.find((item) => item.id === id).name)),
      selectMany(files) {
        const rejected = [];
        for (const file of files) {
          const expected = findExpectedFile(file);
          if (expected) setEntry(expected.id, file, checkFile(file));
          else rejected.push({ name: file.name, problem: checkFile(file) ?? 'Ce fichier ne fait pas partie des quatre attendus.' });
        }
        setUnmatched(rejected);
      },
      removeOne: (id) => setEntries((all) => ({ ...all, [id]: { status: 'empty' } })),
      reset() { setEntries(emptyEntries()); setUnmatched([]); },
    };
  }, [entries, unmatched]);

  return <IngestionContext.Provider value={value}>{children}</IngestionContext.Provider>;
}
