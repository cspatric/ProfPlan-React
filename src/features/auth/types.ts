export type User = {
  id: string
  name: string
  email: string
  profilePicture: string | null
  role: string
  status: string
  /**
   * False for an account created by signing in with Google, which has no
   * password at all. The app offers to set one rather than leaving the person
   * to discover on the sign-in page that theirs does not work.
   */
  hasPassword: boolean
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

export type SetPasswordPayload = {
  password: string
  /** Required only when the account already has a password. */
  currentPassword?: string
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
  /**
   * Deletes the account and everything it owns. Irreversible, which is why it
   * takes a confirmation: the password, or the account's own address when it
   * has no password because it signs in with Google.
   */
  deleteAccount: (confirmation: { password?: string; confirmEmail?: string }) => Promise<void>
  /**
   * Sets the first password, or changes an existing one. Resolves to whether
   * the sessions were ended, which happens on a change and not on a first
   * password: the caller has to send the person back to the sign-in page.
   */
  setPassword: (payload: SetPasswordPayload) => Promise<boolean>
}
