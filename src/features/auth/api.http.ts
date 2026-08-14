import { http } from '@/lib/http'
import type { AuthApi, LoginPayload, Providers, RegisterPayload, User } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   POST /auth/register  { name, email, password }  -> UserResponse (201, sets cookies)
 *   POST /auth/login     { email, password }         -> UserResponse (sets cookies)
 *   GET  /auth/me                                     -> UserResponse
 *   POST /auth/logout                                 -> { detail } (clears cookies)
 *   POST /auth/password-reset          { email }       -> { detail } (202, always)
 *   POST /auth/password-reset/confirm  { token, password } -> { detail }
 *   POST /auth/email-verification/confirm { token }    -> { detail }
 *   GET  /auth/providers                              -> { google }
 *
 * The session is kept via an HttpOnly cookie; http() always sends credentials.
 */

// Raw backend shape (FastAPI/Pydantic).
type UserResponse = {
  uuid: string
  name: string
  email: string
  profile_picture: string | null
  role: string
  status: string
}

function toUser(response: UserResponse): User {
  return {
    id: response.uuid,
    name: response.name,
    email: response.email,
    profilePicture: response.profile_picture,
    role: response.role,
    status: response.status,
  }
}

export const httpAuthApi: AuthApi = {
  async login(payload: LoginPayload) {
    return toUser(await http<UserResponse>('/auth/login', { method: 'POST', body: payload }))
  },

  async register(payload: RegisterPayload) {
    return toUser(await http<UserResponse>('/auth/register', { method: 'POST', body: payload }))
  },

  async me() {
    return toUser(await http<UserResponse>('/auth/me'))
  },

  async logout() {
    await http('/auth/logout', { method: 'POST' })
  },

  async requestPasswordReset(email) {
    await http('/auth/password-reset', { method: 'POST', body: { email } })
  },

  async confirmPasswordReset(token, password) {
    await http('/auth/password-reset/confirm', {
      method: 'POST',
      body: { token, password },
    })
  },

  async confirmEmailVerification(token) {
    await http('/auth/email-verification/confirm', { method: 'POST', body: { token } })
  },

  async providers() {
    return http<Providers>('/auth/providers')
  },
}
