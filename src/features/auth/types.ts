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

export type Providers = {
  /** Whether the backend has Google credentials configured. */
  google: boolean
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
  /**
   * Account recovery. The backend answers the request identically whether or
   * not the address exists, so none of these can be used to find out who has
   * an account; the screens must say the same thing back.
   */
  requestPasswordReset: (email: string) => Promise<void>
  confirmPasswordReset: (token: string, password: string) => Promise<void>
  confirmEmailVerification: (token: string) => Promise<void>
  /**
   * Which external sign-in options this backend can offer. Asked at runtime
   * because it depends on the deployment's configuration, not on this build.
   */
  providers: () => Promise<Providers>
}
