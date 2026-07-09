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
 * Contrato de autenticacao. A sessao vive num cookie HttpOnly, entao nenhum
 * metodo devolve token: login/register apenas retornam o usuario e o cookie
 * e definido pelo backend na resposta.
 */
export type AuthApi = {
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  me: () => Promise<User>
  logout: () => Promise<void>
}
