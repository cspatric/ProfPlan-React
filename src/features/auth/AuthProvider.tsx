import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from './api'
import { AuthContext } from './auth-context'
import type { AuthContextValue } from './auth-context'
import type { LoginPayload, RegisterPayload, User } from './types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // On boot, ask the backend who the current session's user is.
  // The HttpOnly cookie travels on its own; a 401 just means "no session".
  useEffect(() => {
    let cancelled = false

    authApi
      .me()
      .then((loggedInUser) => {
        if (!cancelled) setUser(loggedInUser)
      })
      .catch(() => {
        // no valid session: stays logged out
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    setUser(await authApi.login(payload))
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    setUser(await authApi.register(payload))
  }, [])

  const logout = useCallback(async () => {
    // Clears the session on the server (the HttpOnly cookie can't be
    // cleared by JS). Even if the call fails, logs out locally.
    try {
      await authApi.logout()
    } finally {
      setUser(null)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: user !== null,
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
