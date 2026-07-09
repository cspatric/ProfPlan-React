const API_URL = import.meta.env.VITE_API_URL ?? ''

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

async function tratarResposta<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new HttpError(response.status, await extrairMensagemDeErro(response))
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

/**
 * Wrapper fino sobre o fetch: monta a URL base, serializa JSON e normaliza
 * os erros em HttpError.
 *
 * A autenticacao e por cookie HttpOnly emitido pelo backend, entao toda
 * requisicao envia as credenciais (`credentials: 'include'`) e nenhum token
 * trafega pelo JS.
 */
export async function http<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options

  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
    credentials: 'include',
  })

  return tratarResposta<T>(response)
}

/**
 * Variante para multipart/form-data (upload de arquivo). Nao define
 * Content-Type manualmente: o browser precisa gerar o boundary do form.
 */
export async function httpUpload<T>(
  path: string,
  form: FormData,
  options: { signal?: AbortSignal } = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    body: form,
    signal: options.signal,
    credentials: 'include',
  })

  return tratarResposta<T>(response)
}

type CorpoErro = {
  // Erros de dominio vem como string; erros de validacao (422) do FastAPI
  // vem como uma lista de itens { msg, loc, ... }.
  detail?: string | Array<{ msg?: string }>
  message?: string
}

async function extrairMensagemDeErro(response: Response): Promise<string> {
  try {
    const dados = (await response.json()) as CorpoErro

    if (typeof dados.detail === 'string') return dados.detail
    if (Array.isArray(dados.detail)) {
      const msg = dados.detail.map((d) => d.msg).filter(Boolean).join('; ')
      if (msg) return msg
    }
    if (dados.message) return dados.message
  } catch {
    // corpo vazio ou nao-JSON: cai no fallback abaixo
  }
  return `Erro ${response.status}`
}
