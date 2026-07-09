import { HttpError } from '@/lib/http'
import type { AuthApi, User } from './types'

/**
 * Adaptador em memoria, para desenvolver o front sem backend.
 * Ativado por VITE_AUTH_MOCK=true. Nao usar em producao.
 *
 * As contas sao persistidas no localStorage porque, sem isso, um reload
 * apagaria o cadastro e a restauracao de sessao falharia sempre.
 */

type ContaMock = User & { password: string }

const CHAVE_CONTAS = 'mock:accounts'
const PREFIXO_TOKEN = 'mock-token:'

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
      throw new HttpError(401, 'E-mail ou senha invalidos')
    }

    const user = semSenha(conta)
    return { user, token: `${PREFIXO_TOKEN}${user.id}` }
  },

  async register({ name, email, password }) {
    await atraso()

    const contas = lerContas()
    const chave = email.toLowerCase()

    if (contas.some((c) => c.email === chave)) {
      throw new HttpError(409, 'Ja existe uma conta com este e-mail')
    }

    const conta: ContaMock = { id: crypto.randomUUID(), name, email: chave, password }
    gravarContas([...contas, conta])

    const user = semSenha(conta)
    return { user, token: `${PREFIXO_TOKEN}${user.id}` }
  },

  async me(token) {
    await atraso(150)

    if (!token.startsWith(PREFIXO_TOKEN)) throw new HttpError(401, 'Sessao invalida')

    const id = token.slice(PREFIXO_TOKEN.length)
    const conta = lerContas().find((c) => c.id === id)
    if (!conta) throw new HttpError(401, 'Sessao invalida')

    return semSenha(conta)
  },
}
