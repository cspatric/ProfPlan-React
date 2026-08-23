const API_URL = import.meta.env.VITE_API_URL ?? ''

// The auth cookies are HttpOnly, so a malicious page can still make the browser
// send them. The backend defends with a double-submit cookie: it sets a second,
// readable `csrf_token` cookie and rejects any unsafe request whose
// `X-CSRF-Token` header does not match it. Only a page on our own origin can
// read that cookie, which is what makes the header proof of origin.
//
// GET/HEAD/OPTIONS are exempt, and so are login and register: no session
// exists yet when those run.
const CSRF_COOKIE = 'csrf_token'
const CSRF_HEADER = 'X-CSRF-Token'
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

/** The CSRF header for an unsafe method, or nothing when it does not apply. */
function csrfHeader(method: string): Record<string, string> {
  if (!UNSAFE_METHODS.has(method)) return {}
  const token = readCookie(CSRF_COOKIE)
  return token ? { [CSRF_HEADER]: token } : {}
}

// The access cookie lasts minutes, the refresh cookie lasts weeks. Without
// the retry below, the app died at the first expiry: a write came back 401
// (or 403, once the CSRF cookie went with it) and the person was left staring
// at a filled-in form that refused to submit, still apparently logged in.
//
// Nothing here refreshes ahead of time. Expiry is announced by the response,
// so the only reliable trigger is the failure itself.
const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh']

/** One refresh at a time: ten parallel 401s must not become ten refreshes. */
let refreshing: Promise<boolean> | null = null

function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(`${API_URL}/auth/refresh`, {
    method: 'POST',
    headers: csrfHeader('POST'),
    credentials: 'include',
  })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

export class HttpError extends Error {
  readonly status: number
  /**
   * The backend's stable identifier for this failure, when it sent one.
   *
   * This is what gets shown to a person, translated. `message` is the
   * backend's English sentence and stays as the fallback: a code the interface
   * has not been taught yet still has to say something, and an English sentence
   * beats a raw identifier on the screen.
   */
  readonly code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const { message, code } = await extractError(response)
    throw new HttpError(response.status, message, code)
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
 * request sends credentials (`credentials: 'include'`) and no auth token
 * travels through JS. Unsafe methods additionally mirror the readable
 * `csrf_token` cookie into a header; see csrfHeader above.
 */
export async function http<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal } = options

  // Built per attempt: a refresh issues a new csrf_token cookie, and the
  // retry has to carry the new value, not the one read before the refresh.
  const send = () => {
    const headers: Record<string, string> = { ...csrfHeader(method) }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    return fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      credentials: 'include',
    })
  }

  return handleResponse<T>(await withRefresh(path, send))
}

/**
 * Sends the request; on an expired session, refreshes once and sends again.
 *
 * The auth endpoints are excluded: a 401 from login means the password was
 * wrong, and refreshing on a failed refresh is a loop.
 */
async function withRefresh(path: string, send: () => Promise<Response>) {
  const response = await send()

  const expired = response.status === 401 || response.status === 403
  if (!expired || AUTH_PATHS.some((p) => path.startsWith(p))) return response

  return (await refreshSession()) ? send() : response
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
  const send = () =>
    fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: csrfHeader('POST'),
      body: form,
      signal: options.signal,
      credentials: 'include',
    })

  return handleResponse<T>(await withRefresh(path, send))
}

type ErrorBody = {
  // Domain errors come as a string; FastAPI validation errors (422) come as
  // a list of items { msg, loc, ... }.
  detail?: string | Array<{ msg?: string }>
  message?: string
  /** Stable identifier, on the app's own errors. Absent on FastAPI's own. */
  code?: string
}

async function extractError(
  response: Response,
): Promise<{ message: string; code?: string }> {
  try {
    const data = (await response.json()) as ErrorBody
    const code = typeof data.code === 'string' ? data.code : undefined

    if (typeof data.detail === 'string') return { message: data.detail, code }
    if (Array.isArray(data.detail)) {
      const msg = data.detail.map((d) => d.msg).filter(Boolean).join('; ')
      // A 422 from FastAPI's own validation names the field that is wrong, and
      // that sentence is more use than any code could be, so it is not
      // replaced by one.
      if (msg) return { message: msg, code }
    }
    if (data.message) return { message: data.message, code }
    return { message: `Error ${response.status}`, code }
  } catch {
    // Empty or non-JSON body — a proxy error page, or a dropped connection.
    return { message: `Error ${response.status}` }
  }
}
