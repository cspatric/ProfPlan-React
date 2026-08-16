import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HttpError, http } from './http'

/**
 * The two mechanisms in here are the ones that killed a session in this
 * project once already: the CSRF header mirrored from a cookie, and the single
 * retry after an expired token. Both are invisible when they work and total
 * when they do not, which is exactly what a test is for.
 */

function setCookie(value: string) {
  Object.defineProperty(document, 'cookie', {
    value,
    writable: true,
    configurable: true,
  })
}

const ok = (body: unknown = {}) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
const status = (code: number) =>
  new Response(JSON.stringify({ detail: 'no' }), {
    status: code,
    headers: { 'content-type': 'application/json' },
  })

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  setCookie('csrf_token=the-token')
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const headersOf = (call: number) =>
  new Headers(fetchMock.mock.calls[call][1].headers as HeadersInit)

/** The paths as the app asked for them, without whatever VITE_API_URL adds. */
const pathsCalled = () =>
  fetchMock.mock.calls.map((call) => String(call[0]).replace(/^.*?(?=\/[a-z-]+$|\/auth\/|\/subjects)/, ''))

describe('the CSRF header', () => {
  it('mirrors the cookie on an unsafe method', async () => {
    fetchMock.mockResolvedValue(ok())

    await http('/subjects', { method: 'POST', body: { name: 'Biology' } })

    expect(headersOf(0).get('X-CSRF-Token')).toBe('the-token')
  })

  it('is left off a read, which the backend exempts', async () => {
    fetchMock.mockResolvedValue(ok())

    await http('/subjects')

    expect(headersOf(0).get('X-CSRF-Token')).toBeNull()
  })

  it('is simply absent when there is no cookie to mirror', async () => {
    // Not an exception: a signed-out visitor posting to login has no cookie
    // yet, and that request has to go out.
    setCookie('')
    fetchMock.mockResolvedValue(ok())

    await http('/auth/login', { method: 'POST', body: {} })

    expect(headersOf(0).get('X-CSRF-Token')).toBeNull()
  })
})

describe('the single retry after an expired session', () => {
  it('refreshes once and sends the request again', async () => {
    fetchMock
      .mockResolvedValueOnce(status(401)) // the request
      .mockResolvedValueOnce(ok()) // the refresh
      .mockResolvedValueOnce(ok({ name: 'Biology' })) // the retry

    const result = await http<{ name: string }>('/subjects')

    expect(result.name).toBe('Biology')
    expect(pathsCalled()).toEqual(['/subjects', '/auth/refresh', '/subjects'])
  })

  it('retries a 403 too, which is what an expired CSRF cookie looks like', async () => {
    fetchMock
      .mockResolvedValueOnce(status(403))
      .mockResolvedValueOnce(ok())
      .mockResolvedValueOnce(ok())

    await http('/subjects', { method: 'POST', body: {} })

    expect(pathsCalled()[1]).toBe('/auth/refresh')
  })

  it('carries the new cookie into the retry, not the one read before', async () => {
    // The refresh issues a fresh csrf_token. A retry sending the old value is
    // a retry that fails for the same reason as the first attempt.
    fetchMock
      .mockResolvedValueOnce(status(403))
      .mockImplementationOnce(async () => {
        setCookie('csrf_token=the-new-token')
        return ok()
      })
      .mockResolvedValueOnce(ok())

    await http('/subjects', { method: 'POST', body: {} })

    expect(headersOf(2).get('X-CSRF-Token')).toBe('the-new-token')
  })

  it('does not retry the auth endpoints', async () => {
    // A 401 from login means the password was wrong, and refreshing after a
    // failed refresh is a loop.
    fetchMock.mockResolvedValue(status(401))

    await expect(http('/auth/login', { method: 'POST', body: {} })).rejects.toThrow(
      HttpError,
    )
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('gives up after one retry rather than looping', async () => {
    fetchMock
      .mockResolvedValueOnce(status(401))
      .mockResolvedValueOnce(ok())
      .mockResolvedValueOnce(status(401))

    await expect(http('/subjects')).rejects.toThrow(HttpError)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('refreshes once for a burst of parallel failures', async () => {
    // Ten expired requests must not become ten refreshes, each rotating the
    // token and invalidating the others.
    fetchMock.mockImplementation(async (url: string) =>
      String(url).endsWith('/auth/refresh') ? ok() : status(401),
    )

    await Promise.allSettled(Array.from({ length: 10 }, () => http('/subjects')))

    const refreshes = fetchMock.mock.calls.filter((call) =>
      String(call[0]).endsWith('/auth/refresh'),
    )
    expect(refreshes).toHaveLength(1)
  })
})

describe('what the caller gets back', () => {
  it('turns a failure into an HttpError with the status on it', async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ detail: 'Email already registered' }), {
        status: 409,
        headers: { 'content-type': 'application/json' },
      }),
    )

    await expect(http('/auth/register', { method: 'POST', body: {} })).rejects.toThrow(
      'Email already registered',
    )
  })

  it('handles a 204 without trying to parse a body', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    await expect(http('/subjects/1', { method: 'DELETE' })).resolves.toBeUndefined()
  })
})
