import { use } from 'react'
import { AuthContext } from './auth-context'

export function useAuth() {
  const contexto = use(AuthContext)

  if (contexto === null) {
    throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  }

  return contexto
}
