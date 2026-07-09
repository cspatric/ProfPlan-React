import { HttpError } from '@/lib/http'
import type { AuthApi, User } from './types'

/**
 * Adaptador em memoria, para desenvolver o front sem backend.
 * Ativado por VITE_AUTH_MOCK=true. Nao usar em producao.
 *
 * Contas e "sessao" ficam no localStorage. A sessao simula o cookie HttpOnly
 * do backend real: guardamos apenas o e-mail logado, nunca uma senha ou token.
 */

type ContaMock = User & { password: string }

const CHAVE_CONTAS = 'mock:accounts'
const CHAVE_SESSAO = 'mock:session-email'

const atraso = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

function lerContas(): ContaMock[] {
  try {
    const bruto = localStorage.getItem(CHAVE_CONTAS)
    return bruto ? (JSON.parse(bruto) as ContaMock[]) : []
  } catch {
    return []
  }
}

function gravarContas(contas: ContaMock[]) {
  localStorage.setItem(CHAVE_CONTAS, JSON.stringify(contas))
}

function semSenha({ password: _password, ...user }: ContaMock): User {
  return user
}

export const mockAuthApi: AuthApi = {
  async login({ email, password }) {
    await atraso()

    const conta = lerContas().find((c) => c.email === email.toLowerCase())
    if (!conta || conta.password !== password) {
      throw new HttpError(401, 'Invalid email or password')
    }

    localStorage.setItem(CHAVE_SESSAO, conta.email)
    return semSenha(conta)
  },

  async register({ name, email, password }) {
    await atraso()

    const contas = lerContas()
    const chave = email.toLowerCase()

    if (contas.some((c) => c.email === chave)) {
      throw new HttpError(409, 'Email already registered')
    }

    const conta: ContaMock = {
      id: crypto.randomUUID(),
      name,
      email: chave,
      password,
      profilePicture: null,
      role: 'user',
      status: 'active',
    }
    gravarContas([...contas, conta])
    localStorage.setItem(CHAVE_SESSAO, conta.email)

    return semSenha(conta)
  },

  async me() {
    await atraso(150)

    const email = localStorage.getItem(CHAVE_SESSAO)
    const conta = email ? lerContas().find((c) => c.email === email) : undefined
    if (!conta) throw new HttpError(401, 'Sessao invalida')

    return semSenha(conta)
  },

  async logout() {
    await atraso(100)
    localStorage.removeItem(CHAVE_SESSAO)
  },
}
