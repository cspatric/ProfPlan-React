import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { DownloadIcon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { UsageMeter } from '@/features/usage/components/UsageMeter'
import { errorMessage } from '@/lib/error-message'
import { useAuth } from '@/features/auth/useAuth'

const API_URL = import.meta.env.VITE_API_URL ?? ''

export function ProfilePage() {
  const { user, deleteAccount } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [confirming, setConfirming] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // An account with no password has nothing to prove with one, so it confirms
  // by typing its own address.
  const byPassword = user?.hasPassword ?? true

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      await deleteAccount(
        byPassword ? { password: confirmation } : { confirmEmail: confirmation },
      )
      navigate('/login', { replace: true })
    } catch (e) {
      setError(errorMessage(e))
      setDeleting(false)
    }
  }

  return (
    /*
      One centred column. The blocks used to carry max-w-md each and sit
      against the left edge of a 1152px page, which left the content hugging one
      side of a very wide empty area. The width now belongs to the column and
      the column is centred, so the sections inherit it and stay aligned with
      each other.
    */
    <section className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">{t('profile.title')}</h1>

      <dl className="mt-4 divide-y divide-neutral-100 rounded-card bg-surface">
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">{t('profile.name')}</dt>
          <dd className="font-medium text-neutral-800">{user?.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">{t('profile.email')}</dt>
          <dd className="font-medium text-neutral-800">{user?.email}</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <div>
            <dt className="text-neutral-500">{t('profile.password')}</dt>
            <dd className="text-xs text-neutral-500">
              {user?.hasPassword
                ? t('profile.passwordSet')
                : t('profile.passwordUnset')}
            </dd>
          </div>
          <Link
            to="/set-password"
            className="text-brand-600 text-sm font-semibold hover:underline"
          >
            {user?.hasPassword ? 'Change' : 'Set a password'}
          </Link>
        </div>
      </dl>

      <section className="mt-10">
        <h2 className="text-sm font-semibold text-neutral-700">{t('profile.aiUsage')}</h2>
        <p className="mt-1 text-sm text-neutral-500">
          {t('profile.aiUsageHint')}
        </p>
        <div className="mt-3">
          <UsageMeter />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-sm font-semibold text-neutral-700">{t('profile.yourData')}</h2>
        <p className="mt-1 text-sm text-neutral-500">
          {t('profile.yourDataHint')}
        </p>
        {/* A plain link, not a fetch: the session is a cookie, so the browser
            downloads the file itself. */}
        <a
          href={`${API_URL}/users/me/export`}
          className="rounded-control bg-surface mt-3 inline-flex items-center gap-2 border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
        >
          <DownloadIcon className="size-4" />
          {t('profile.downloadMyData')}
        </a>
      </section>

      {/*
        Fenced off by a heading and a rule, not by a panel. Everything above
        this line is reversible and nothing below it is, and the red heading
        plus the break is enough to say so: a tinted box around it added a
        second surface to a page that is otherwise flat panels on canvas.
      */}
      <section className="mt-10 border-t border-neutral-100 pt-6">
        <h2 className="text-sm font-bold tracking-tight text-red-700">{t('profile.dangerZone')}</h2>
        <p className="mt-0.5 text-xs text-neutral-500">
          {t('profile.dangerHint')}
        </p>

        <h3 className="mt-4 text-sm font-semibold text-red-700">{t('profile.deleteAccount')}</h3>
        <p className="mt-1 text-sm text-neutral-600">
          {t('profile.deleteAccountHint')}
        </p>

        {confirming ? (
          <div className="mt-3 flex flex-col gap-3">
            <Input
              label={byPassword ? 'Your password:' : `Type ${user?.email} to confirm:`}
              type={byPassword ? 'password' : 'text'}
              autoComplete={byPassword ? 'current-password' : 'off'}
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
            />
            {error && (
              <Alert>{error}</Alert>
            )}
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={handleDelete}
                loading={deleting}
                disabled={!confirmation}
                className="!bg-red-600 !text-white hover:!bg-red-700"
              >
                {t('profile.deleteForGood')}
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="ghost"
            onClick={() => setConfirming(true)}
            className="mt-3 !text-red-700"
          >
            {t('profile.deleteMyAccount')}
          </Button>
        )}
      </section>
    </section>
  )
}
