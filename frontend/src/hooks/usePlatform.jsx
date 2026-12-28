import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStatus } from '../services/platformService.js';

const PlatformContext = createContext(null);
export const usePlatform = () => useContext(PlatformContext);

/** Etat du serveur, partagé par tous les écrans. Relu chaque seconde pendant un traitement. */
export function PlatformProvider({ children }) {
  const [state, setState] = useState({ online: null, loaded: false, job: { state: 'idle' }, files: [] });

  const refresh = useCallback(async () => {
    try { setState({ online: true, ...await getStatus() }); } catch { setState((current) => ({ ...current, online: false })); }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  const delay = state.job.state === 'running' ? 1000 : state.online === false ? 5000 : null;
  useEffect(() => {
    if (!delay) return undefined;
    const timer = setInterval(refresh, delay);
    return () => clearInterval(timer);
  }, [delay, refresh]);

  const value = useMemo(() => ({ ...state, refresh }), [state, refresh]);
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}
