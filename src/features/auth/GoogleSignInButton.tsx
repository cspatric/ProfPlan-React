import { useEffect, useState } from 'react'
import { authApi } from './api'

const API_URL = import.meta.env.VITE_API_URL ?? ''

/**
 * "Continue with Google", drawn only when the backend can actually do it.
 *
 * Whether Google is configured is a property of the running backend, not of
 * this build, so the answer is asked for rather than compiled in. Until it
 * arrives nothing is rendered: a button that appears and then vanishes is
 * worse than one that arrives a moment late.
 *
 * This is a link, not a fetch. The whole point of the flow is that the browser
 * itself goes to Google; an XHR would be blocked by CORS and would land the
 * user nowhere.
 */
export function GoogleSignInButton({ label = 'Continue with Google' }: { label?: string }) {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    let active = true
    authApi
      .providers()
      .then((providers) => {
        if (active) setEnabled(providers.google)
      })
      // A failure here means the button is not shown. The password form is
      // right above it and still works, so there is nothing useful to say.
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  if (!enabled) return null

  return (
    <>
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-neutral-200" />
        <span className="text-xs text-neutral-400">or</span>
        <span className="h-px flex-1 bg-neutral-200" />
      </div>

      <a
        href={`${API_URL}/auth/oauth/google`}
        className="rounded-control focus-visible:outline-brand-500 inline-flex w-full items-center justify-center gap-2.5 border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        <GoogleMark />
        {label}
      </a>
    </>
  )
}

/** Google's mark, inline: the CSP allows no external images. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-[18px] w-[18px]">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  )
}
