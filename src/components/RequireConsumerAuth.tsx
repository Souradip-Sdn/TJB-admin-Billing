import { Navigate, useLocation } from 'react-router-dom'

/**
 * Wraps protected routes for consumers. Redirects to /consumer-login if no consumer auth token is present.
 */
export default function RequireConsumerAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation()

  if (!sessionStorage.getItem('consumer_token')) {
    return <Navigate to="/consumer-login" state={{ from: location }} replace />
  }

  return <>{children}</>
}
