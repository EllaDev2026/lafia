import { useCallback, useEffect, useState } from 'react';

/** Charge une donnée au montage. `load` doit être une fonction stable (service importé). */
export function useAsync(load) {
  const [state, setState] = useState({ status: 'loading', result: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading', result: null, error: null });
    load().then(
      (result) => active && setState({ status: 'ready', result, error: null }),
      (error) => active && setState({ status: 'error', result: null, error }),
    );
    return () => { active = false; };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, reload };
}
