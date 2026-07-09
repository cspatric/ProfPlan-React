const API_URL = import.meta.env.VITE_API_URL ?? ''

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

/**
 * Wrapper fino sobre o fetch: monta a URL base, serializa JSON,
 * anexa o token e normaliza os erros em HttpError.
 */
export async function http<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal } = options

  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })

  if (!response.ok) {
    throw new HttpError(response.status, await extrairMensagemDeErro(response))
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

async function extrairMensagemDeErro(response: Response): Promise<string> {
  try {
    const dados = (await response.json()) as { message?: string; error?: string }
    return dados.message ?? dados.error ?? `Erro ${response.status}`
  } catch {
    return `Erro ${response.status}`
  }
}
