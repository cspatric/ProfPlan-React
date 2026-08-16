import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { DownloadIcon } from '@/components/ui/Icon'
import { Input } from '@/components/ui/Input'
import { errorMessage } from '@/lib/error-message'
import { useAuth } from '@/features/auth/useAuth'

const API_URL = import.meta.env.VITE_API_URL ?? ''

export function ProfilePage() {
  const { user, logout, deleteAccount } = useAuth()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // An account with no password has nothing to prove with one, so it confirms
  // by typing its own address.
  const byPassword = user?.hasPassword ?? true

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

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
    <section>
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Profile</h1>

      <dl className="mt-4 max-w-md divide-y divide-neutral-100 rounded-card bg-surface shadow-card">
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">Name</dt>
          <dd className="font-medium text-neutral-800">{user?.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">Email</dt>
          <dd className="font-medium text-neutral-800">{user?.email}</dd>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-sm">
          <div>
            <dt className="text-neutral-500">Password</dt>
            <dd className="text-xs text-neutral-400">
              {user?.hasPassword
                ? 'Set. You can sign in with your email.'
                : 'Not set: this account signs in with Google only.'}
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

      <Button variant="ghost" onClick={handleLogout} className="mt-4">
        Sign Out
      </Button>

      <section className="mt-10 max-w-md">
        <h2 className="text-sm font-semibold text-neutral-700">Your data</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Everything this account owns, as one file: your subjects and plans, every
          activity, the text read from each document, and the passages each activity
          was written from.
        </p>
        {/* A plain link, not a fetch: the session is a cookie, so the browser
            downloads the file itself. */}
        <a
          href={`${API_URL}/users/me/export`}
          className="rounded-control mt-3 inline-flex items-center gap-2 border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
        >
          <DownloadIcon className="size-4" />
          Download my data
        </a>
      </section>

      <section className="mt-10 max-w-md border-t border-neutral-100 pt-6">
        <h2 className="text-sm font-semibold text-red-700">Delete this account</h2>
        <p className="mt-1 text-sm text-neutral-500">
          Your subjects, plans, activities and uploaded files are deleted, not hidden.
          There is no undo, so download your data first if you want to keep it.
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
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={handleDelete}
                loading={deleting}
                disabled={!confirmation}
                className="!bg-red-600 !text-white hover:!bg-red-700"
              >
                Delete for good
              </Button>
              <Button variant="ghost" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="ghost"
            onClick={() => setConfirming(true)}
            className="mt-3 !text-red-700"
          >
            Delete my account
          </Button>
        )}
      </section>
    </section>
  )
}
