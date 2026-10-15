import { Navigate, useLocation } from 'react-router-dom'
import { isAuthenticated } from '@/lib/auth'

/**
 * Wraps protected routes. Redirects to /login if no auth token is present.
 */
export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation()

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
