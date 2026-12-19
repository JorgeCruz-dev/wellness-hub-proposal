import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from './SessionContext';
import { LandingPage } from '../pages/LandingPage';

/**
 * Gate for the signed-in app. Signed-out visitors see the landing page at "/",
 * and any other page sends them to sign in, remembering where they were going.
 */
export function RequireAuth() {
  const { auth } = useSession();
  const location = useLocation();
  if (auth) return <Outlet />;
  if (location.pathname === '/') return <LandingPage />;
  const returnTo = location.pathname + location.search;
  return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace />;
}
