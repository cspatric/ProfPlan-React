import { http } from '@/lib/http'
import type { AuthApi, LoginPayload, RegisterPayload, User } from './types'

/**
 * Adaptador real. Endpoints (prefixados por VITE_API_URL, ex. /api/v1):
 *   POST /auth/register  { name, email, password }  -> UserResponse (201, seta cookies)
 *   POST /auth/login     { email, password }         -> UserResponse (seta cookies)
 *   GET  /auth/me                                     -> UserResponse
 *   POST /auth/logout                                 -> { detail } (limpa cookies)
 *
 * A sessao e mantida por cookie HttpOnly; o http() envia credenciais sempre.
 */

// Formato cru do backend (FastAPI/Pydantic).
type UserResponse = {
  uuid: string
  name: string
  email: string
  profile_picture: string | null
  role: string
  status: string
}

function paraUser(resposta: UserResponse): User {
  return {
    id: resposta.uuid,
    name: resposta.name,
    email: resposta.email,
    profilePicture: resposta.profile_picture,
    role: resposta.role,
    status: resposta.status,
  }
}

export const httpAuthApi: AuthApi = {
  async login(payload: LoginPayload) {
    return paraUser(await http<UserResponse>('/auth/login', { method: 'POST', body: payload }))
  },

  async register(payload: RegisterPayload) {
    return paraUser(await http<UserResponse>('/auth/register', { method: 'POST', body: payload }))
  },

  async me() {
    return paraUser(await http<UserResponse>('/auth/me'))
  },

  async logout() {
    await http('/auth/logout', { method: 'POST' })
  },
}
