import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from './api'
import { AuthContext } from './auth-context'
import type { AuthContextValue } from './auth-context'
import type { LoginPayload, RegisterPayload, User } from './types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [carregando, setCarregando] = useState(true)

  // No boot, pergunta ao backend quem e o usuario da sessao atual.
  // O cookie HttpOnly viaja sozinho; um 401 apenas significa "sem sessao".
  useEffect(() => {
    let cancelado = false

    authApi
      .me()
      .then((usuario) => {
        if (!cancelado) setUser(usuario)
      })
      .catch(() => {
        // sem sessao valida: segue deslogado
      })
      .finally(() => {
        if (!cancelado) setCarregando(false)
      })

    return () => {
      cancelado = true
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    setUser(await authApi.login(payload))
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    setUser(await authApi.register(payload))
  }, [])

  const logout = useCallback(async () => {
    // Limpa a sessao no servidor (o cookie HttpOnly nao pode ser apagado pelo
    // JS). Mesmo que a chamada falhe, desconecta localmente.
    try {
      await authApi.logout()
    } finally {
      setUser(null)
    }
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
