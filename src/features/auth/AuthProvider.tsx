import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from './api'
import { AuthContext } from './auth-context'
import type { AuthContextValue } from './auth-context'
import { tokenStorage } from './token-storage'
import type { LoginPayload, RegisterPayload, User } from './types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [carregando, setCarregando] = useState(true)

  // No boot, tenta reidratar a sessao a partir do token salvo.
  // Um token invalido ou expirado e descartado silenciosamente.
  useEffect(() => {
    const token = tokenStorage.get()
    if (!token) {
      setCarregando(false)
      return
    }

    let cancelado = false

    authApi
      .me(token)
      .then((usuario) => {
        if (!cancelado) setUser(usuario)
      })
      .catch(() => {
        tokenStorage.clear()
      })
      .finally(() => {
        if (!cancelado) setCarregando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const { user: usuario, token } = await authApi.login(payload)
    tokenStorage.set(token)
    setUser(usuario)
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const { user: usuario, token } = await authApi.register(payload)
    tokenStorage.set(token)
    setUser(usuario)
  }, [])

  const logout = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
  }, [])

  const valor = useMemo<AuthContextValue>(
    () => ({
      user,
      carregando,
      autenticado: user !== null,
      login,
      register,
      logout,
    }),
    [user, carregando, login, register, logout],
  )

  return <AuthContext value={valor}>{children}</AuthContext>
}
