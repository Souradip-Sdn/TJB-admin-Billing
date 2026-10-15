/**
 * Lightweight auth token helpers.
 * Token is persisted in localStorage so it survives page refreshes.
 */

const TOKEN_KEY = 'tjb_access_token'
const USER_KEY = 'tjb_user_info'

export function setAuthToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function setUserInfo(info: Record<string, any>) {
  localStorage.setItem(USER_KEY, JSON.stringify(info))
}

export function getUserInfo(): Record<string, any> | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function isAuthenticated(): boolean {
  return !!getAuthToken()
}

/** Returns headers object with Authorization bearer token (if available). */
export function authHeaders(): Record<string, string> {
  const token = getAuthToken()
  if (!token) return {}
  return { Authorization: `Bearer ${token}` }
}
