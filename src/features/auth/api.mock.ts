import { HttpError } from '@/lib/http'
import type { AuthApi, User } from './types'

/**
 * In-memory adapter, for developing the frontend without a backend.
 * Enabled by VITE_AUTH_MOCK=true. Do not use in production.
 *
 * Accounts and "session" live in localStorage. The session simulates the
 * real backend's HttpOnly cookie: we only store the logged-in email, never
 * a password or token.
 */

type MockAccount = User & { password: string }

const ACCOUNTS_KEY = 'mock:accounts'
const SESSION_KEY = 'mock:session-email'

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

function readAccounts(): MockAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    return raw ? (JSON.parse(raw) as MockAccount[]) : []
  } catch {
    return []
  }
}

function writeAccounts(accounts: MockAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

function withoutPassword({ password: _password, ...user }: MockAccount): User {
  return user
}

export const mockAuthApi: AuthApi = {
  async login({ email, password }) {
    await delay()

    const account = readAccounts().find((a) => a.email === email.toLowerCase())
    if (!account || account.password !== password) {
      throw new HttpError(401, 'Invalid email or password')
    }

    localStorage.setItem(SESSION_KEY, account.email)
    return withoutPassword(account)
  },

  async register({ name, email, password }) {
    await delay()

    const accounts = readAccounts()
    const key = email.toLowerCase()

    if (accounts.some((a) => a.email === key)) {
      throw new HttpError(409, 'Email already registered')
    }

    const account: MockAccount = {
      id: crypto.randomUUID(),
      name,
      email: key,
      password,
      profilePicture: null,
      role: 'user',
      status: 'active',
      // Every mock account is created with one; the mock has no provider to
      // sign in with, so a passwordless account cannot arise here.
      hasPassword: true,
    }
    writeAccounts([...accounts, account])
    localStorage.setItem(SESSION_KEY, account.email)

    return withoutPassword(account)
  },

  async me() {
    await delay(150)

    const email = localStorage.getItem(SESSION_KEY)
    const account = email ? readAccounts().find((a) => a.email === email) : undefined
    if (!account) throw new HttpError(401, 'Invalid session')

    return withoutPassword(account)
  },

  async requestPasswordReset() {
    await delay()
  },

  async confirmPasswordReset() {
    await delay()
  },

  async confirmEmailVerification() {
    await delay()
  },

  async logout() {
    await delay(100)
    localStorage.removeItem(SESSION_KEY)
  },

  // The mock cannot stand in for a round trip through Google, so the button
  // stays hidden rather than leading somewhere that does not exist.
  async providers() {
    await delay(50)
    return { google: false }
  },

  async deleteAccount() {
    await delay()
    const email = localStorage.getItem(SESSION_KEY)
    writeAccounts(readAccounts().filter((a) => a.email !== email))
    localStorage.removeItem(SESSION_KEY)
  },

  async setPassword({ password }) {
    await delay()
    const email = localStorage.getItem(SESSION_KEY)
    const accounts = readAccounts()
    const account = accounts.find((a) => a.email === email)
    if (!account) throw new HttpError(401, 'Invalid session')
    account.password = password
    writeAccounts(accounts)
    return false
  },
}
