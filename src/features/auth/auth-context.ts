import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, User } from './types'

export type AuthContextValue = {
  user: User | null
  /** true enquanto a sessao existente esta sendo restaurada no boot. */
  carregando: boolean
  autenticado: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
