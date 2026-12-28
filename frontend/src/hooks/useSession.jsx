import { createContext, useContext, useMemo, useState } from 'react';

// DEMONSTRATION : cette session retient seulement « connecté ou non » dans le navigateur.
// Elle ne protège rien. La vraie vérification se fera sur le serveur (phase 2).
const SESSION_KEY = 'lafia-connecte';
const INTRO_KEY = 'lafia-intro-vue';

const SessionContext = createContext(null);
export const useSession = () => useContext(SessionContext);

export function SessionProvider({ children }) {
  const [connected, setConnected] = useState(() => localStorage.getItem(SESSION_KEY) === 'oui');
  const [introSeen, setIntroSeen] = useState(() => sessionStorage.getItem(INTRO_KEY) === 'oui');

  const value = useMemo(() => ({
    connected,
    introSeen,
    login() { localStorage.setItem(SESSION_KEY, 'oui'); setConnected(true); },
    logout() { localStorage.removeItem(SESSION_KEY); setConnected(false); },
    finishIntro() { sessionStorage.setItem(INTRO_KEY, 'oui'); setIntroSeen(true); },
  }), [connected, introSeen]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
