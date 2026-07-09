import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { LoadingScreen } from '@/components/LoadingScreen'

/**
 * Blocks private routes. While the session is being restored, nothing
 * redirects — otherwise a reload on a protected route would kick the
 * authenticated user to login before the token is validated.
 */
export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return <LoadingScreen />

  if (!isAuthenticated) {
    // `state.from` allows returning to the original destination after login.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
