import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from './api'
import { AuthContext } from './auth-context'
import type { AuthContextValue } from './auth-context'
import type { LoginPayload, RegisterPayload, SetPasswordPayload, User } from './types'
import { clearTabCache } from '@/lib/tab-cache'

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

  const setPassword = useCallback(async (payload: SetPasswordPayload) => {
    const sessionEnded = await authApi.setPassword(payload)
    // On a change the backend revoked every session and cleared the cookies,
    // so holding on to the user here would show an app that no longer works.
    // On a first password only the flag changed, and it is the flag the
    // prompt to set one is drawn from.
    setUser((current) =>
      sessionEnded || current === null ? null : { ...current, hasPassword: true },
    )
    return sessionEnded
  }, [])

  const deleteAccount = useCallback(
    async (confirmation: { password?: string; confirmEmail?: string }) => {
      await authApi.deleteAccount(confirmation)
      // There is no account to be signed in to any more.
      clearTabCache()
      setUser(null)
    },
    [],
  )

  const logout = useCallback(async () => {
    // Clears the session on the server (the HttpOnly cookie can't be
    // cleared by JS). Even if the call fails, logs out locally.
    try {
      await authApi.logout()
    } finally {
      // Before setUser, and in `finally` so it also runs when the server call
      // failed: the lists cached for this tab are one account's data, and the
      // next person to sign in here must not see them while their own request
      // is still in flight.
      clearTabCache()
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
      setPassword,
      deleteAccount,
    }),
    [user, loading, login, register, logout, setPassword, deleteAccount],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
