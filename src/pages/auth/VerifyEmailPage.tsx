import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { authApi } from '@/features/auth/api'
import { errorMessage } from '@/lib/error-message'

type State = 'working' | 'done' | 'failed'

/**
 * Where the verification email lands: `/verify-email?token=...`.
 *
 * Nothing to fill in: opening the link is the whole action, so the token is
 * spent on arrival and the page only reports how it went.
 */
export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const { t } = useTranslation()
  const token = params.get('token') ?? ''
  const [state, setState] = useState<State>(token ? 'working' : 'failed')
  const [error, setError] = useState<string | null>(
    token ? null : 'This page needs the link from the email.',
  )
  // React runs effects twice in development; the token can only be spent once,
  // and the second attempt would report a failure for a verification that in
  // fact succeeded.
  const attempted = useRef(false)

  useEffect(() => {
    if (!token || attempted.current) return
    attempted.current = true

    authApi
      .confirmEmailVerification(token)
      .then(() => setState('done'))
      .catch((e) => {
        setError(errorMessage(e))
        setState('failed')
      })
  }, [token])

  return (
    <>
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">
          {state === 'working'
            ? t('auth.verifying')
            : state === 'done'
              ? t('auth.emailVerified')
              : t('auth.couldNotVerify')}
        </h1>
      </header>

      {state === 'working' && (
        <div className="flex flex-col items-center gap-3">
          <span
            aria-hidden
            className="border-brand-200 border-t-brand-500 size-7 animate-spin rounded-full border-2"
          />
          <p role="status" className="text-sm text-neutral-500">
            {t('auth.checkingLink')}
          </p>
        </div>
      )}

      {state === 'done' && (
        <p className="text-center text-sm text-neutral-500">
          {t('auth.emailConfirmed')}
        </p>
      )}

      {state === 'failed' && (
        <p role="alert" className="text-center text-sm text-neutral-500">
          {error} A verification link works once and expires; asking for a new one from
          your profile is the way round it.
        </p>
      )}

      <Link
        to="/login"
        className="text-brand-600 mt-6 block text-center text-sm font-medium hover:underline"
      >
        {t('auth.goToLogin')}
      </Link>
    </>
  )
}
