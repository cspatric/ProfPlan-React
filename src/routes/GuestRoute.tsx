import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { LoadingScreen } from '@/components/LoadingScreen'

type LocationState = { from?: { pathname: string } }

/** Keeps an already authenticated user from seeing login/register. */
export function GuestRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />

  if (isAuthenticated) {
    // When login happens, this guard re-renders before the page can
    // navigate. That's why it needs to know the same destination:
    // otherwise it would win the race and send the user to "/".
    const destination = (location.state as LocationState | null)?.from?.pathname ?? '/'
    return <Navigate to={destination} replace />
  }

  return <Outlet />
}
