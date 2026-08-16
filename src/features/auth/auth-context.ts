import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, SetPasswordPayload, User } from './types'

export type AuthContextValue = {
  user: User | null
  /** true while the existing session is being restored on boot. */
  loading: boolean
  isAuthenticated: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
  /**
   * Sets the first password or changes an existing one. Resolves to whether
   * the session ended, which it does on a change: the caller sends the person
   * to the sign-in page in that case.
   */
  setPassword: (payload: SetPasswordPayload) => Promise<boolean>
  /** Deletes the account. The session is over when this resolves. */
  deleteAccount: (confirmation: {
    password?: string
    confirmEmail?: string
  }) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
