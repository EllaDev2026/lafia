import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from '../../hooks/useSession.jsx';

/** Introduction, puis connexion, puis application. */
export default function RequireSession() {
  const { connected, introSeen } = useSession();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  if (!introSeen && (isHome || !connected)) return <Navigate to="/bienvenue" replace />;
  if (!connected) return <Navigate to="/connexion" replace />;
  return <Outlet />;
}
