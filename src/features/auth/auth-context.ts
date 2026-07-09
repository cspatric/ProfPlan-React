import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, User } from './types'

export type AuthContextValue = {
  user: User | null
  /** true while the existing session is being restored on boot. */
  loading: boolean
  isAuthenticated: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
