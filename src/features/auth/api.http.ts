import { http } from '@/lib/http'
import type { AuthApi, AuthResponse, User } from './types'

/**
 * Adaptador real. Assume que o backend expoe:
 *   POST {VITE_API_URL}/auth/login     -> { user, token }
 *   POST {VITE_API_URL}/auth/register  -> { user, token }
 *   GET  {VITE_API_URL}/auth/me        -> user   (Bearer token)
 */
export const httpAuthApi: AuthApi = {
  login: (payload) => http<AuthResponse>('/auth/login', { method: 'POST', body: payload }),

  register: (payload) => http<AuthResponse>('/auth/register', { method: 'POST', body: payload }),

  me: (token) => http<User>('/auth/me', { token }),
}
