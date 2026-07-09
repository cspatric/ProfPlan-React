export type User = {
  id: string
  name: string
  email: string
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

export type AuthResponse = {
  user: User
  token: string
}

/** Contrato que qualquer adaptador de autenticacao precisa cumprir. */
export type AuthApi = {
  login: (payload: LoginPayload) => Promise<AuthResponse>
  register: (payload: RegisterPayload) => Promise<AuthResponse>
  me: (token: string) => Promise<User>
}
