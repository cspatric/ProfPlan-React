export type User = {
  id: string
  name: string
  email: string
  profilePicture: string | null
  role: string
  status: string
}

export type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = {
  name: string
  email: string
  password: string
}

/**
 * Authentication contract. The session lives in an HttpOnly cookie, so no
 * method returns a token: login/register only return the user and the
 * cookie is set by the backend in the response.
 */
export type AuthApi = {
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  me: () => Promise<User>
  logout: () => Promise<void>
}
