const API_URL = import.meta.env.VITE_API_URL ?? ''

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new HttpError(response.status, await extractErrorMessage(response))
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
 * Thin wrapper over fetch: builds the base URL, serializes JSON and
 * normalizes errors into HttpError.
 *
 * Authentication is via an HttpOnly cookie issued by the backend, so every
 * request sends credentials (`credentials: 'include'`) and no token travels
 * through JS.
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

  return handleResponse<T>(response)
}

/**
 * Variant for multipart/form-data (file upload). Doesn't set Content-Type
 * manually: the browser needs to generate the form's boundary.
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

  return handleResponse<T>(response)
}

type ErrorBody = {
  // Domain errors come as a string; FastAPI validation errors (422) come as
  // a list of items { msg, loc, ... }.
  detail?: string | Array<{ msg?: string }>
  message?: string
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as ErrorBody

    if (typeof data.detail === 'string') return data.detail
    if (Array.isArray(data.detail)) {
      const msg = data.detail.map((d) => d.msg).filter(Boolean).join('; ')
      if (msg) return msg
    }
    if (data.message) return data.message
  } catch {
    // empty or non-JSON body: fall through to the fallback below
  }
  return `Error ${response.status}`
}
