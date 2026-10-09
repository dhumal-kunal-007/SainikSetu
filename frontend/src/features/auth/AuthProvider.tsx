import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type AccountUser = { id: string; display_name: string; email: string; phone_number: string; role: string }
type AuthContextValue = {
  user: AccountUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<AccountUser>
  register: (data: { display_name: string; email: string; phone_number: string; password: string }) => Promise<AccountUser>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api').replace(/\/$/, '')
const ACCESS_KEY = 'sainiksetu.access'
const REFRESH_KEY = 'sainiksetu.refresh'

function authenticatedApi<T>(path: string, init: RequestInit = {}) {
  return api<T>(path, init, true)
}

async function api<T>(path: string, init: RequestInit = {}, authenticated = false, mayRefresh = true): Promise<T> {
  const headers = new Headers(init.headers)
  if (!(init.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  if (authenticated) {
    const access = sessionStorage.getItem(ACCESS_KEY)
    if (access) headers.set('Authorization', `Bearer ${access}`)
  }
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401 && authenticated) {
      const refresh = sessionStorage.getItem(REFRESH_KEY)
      if (refresh && mayRefresh) {
        try {
          const rotated = await api<{ access: string; refresh?: string }>('/v1/auth/token/refresh/', {
            method: 'POST', body: JSON.stringify({ refresh }),
          }, false, false)
          sessionStorage.setItem(ACCESS_KEY, rotated.access)
          if (rotated.refresh) sessionStorage.setItem(REFRESH_KEY, rotated.refresh)
          return api<T>(path, init, true, false)
        } catch {
          sessionStorage.removeItem(ACCESS_KEY)
          sessionStorage.removeItem(REFRESH_KEY)
        }
      } else {
        sessionStorage.removeItem(ACCESS_KEY)
        sessionStorage.removeItem(REFRESH_KEY)
      }
    }
    const fields = body?.error?.fields as Record<string, string[] | string> | undefined
    const fieldMessage = fields ? Object.values(fields).flatMap((value) => Array.isArray(value) ? value : [value]).find(Boolean) : undefined
    throw new Error(fieldMessage || body?.error?.message || 'We couldn’t complete that request. Please try again.')
  }
  return body as T
}

async function loadAccount(): Promise<AccountUser> {
  const result = await api<{ data: { user: AccountUser } }>('/v1/auth/me/', {}, true)
  return result.data.user
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AccountUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sessionStorage.getItem(ACCESS_KEY)) {
      setLoading(false)
      return
    }
    loadAccount().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false))
  }, [])

  const signIn = async (email: string, password: string): Promise<AccountUser> => {
    const tokens = await api<{ access: string; refresh: string }>('/v1/auth/token/', {
      method: 'POST', body: JSON.stringify({ email, password }),
    })
    sessionStorage.setItem(ACCESS_KEY, tokens.access)
    sessionStorage.setItem(REFRESH_KEY, tokens.refresh)
    try {
      const account = await loadAccount()
      setUser(account)
      return account
    } catch (error) {
      sessionStorage.removeItem(ACCESS_KEY)
      sessionStorage.removeItem(REFRESH_KEY)
      throw error
    }
  }

  const register = async (data: { display_name: string; email: string; phone_number: string; password: string }): Promise<AccountUser> => {
    await api('/v1/auth/register/', { method: 'POST', body: JSON.stringify(data) })
    return signIn(data.email, data.password)
  }

  const signOut = async () => {
    const refresh = sessionStorage.getItem(REFRESH_KEY)
    if (refresh) {
      try { await api('/v1/auth/logout/', { method: 'POST', body: JSON.stringify({ refresh }) }) } catch { /* Clear the local session even if revocation is unavailable. */ }
    }
    sessionStorage.removeItem(ACCESS_KEY)
    sessionStorage.removeItem(REFRESH_KEY)
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, signIn, register, signOut }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export { AuthProvider, authenticatedApi, useAuth }
