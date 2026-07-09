import { http } from '@/lib/http'
import type { AuthApi, LoginPayload, RegisterPayload, User } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   POST /auth/register  { name, email, password }  -> UserResponse (201, sets cookies)
 *   POST /auth/login     { email, password }         -> UserResponse (sets cookies)
 *   GET  /auth/me                                     -> UserResponse
 *   POST /auth/logout                                 -> { detail } (clears cookies)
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
}
