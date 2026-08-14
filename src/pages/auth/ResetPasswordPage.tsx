import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { authApi } from '@/features/auth/api'
import { useForm } from '@/lib/useForm'
import { LIMITS, all, maxLength, minLength, required } from '@/lib/validation'

const RULES = {
  password: all(
    required('The password'),
    minLength(LIMITS.password.min, 'The password'),
    maxLength(LIMITS.password.max, 'The password'),
  ),
  confirmation: required('The confirmation'),
}

/**
 * Where the reset email lands: `/reset-password?token=...`.
 *
 * The token is spent here, and the backend ends every session when it is, so
 * the next step is signing in again rather than being let straight through.
 */
export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') ?? ''
  const [done, setDone] = useState(false)

  const form = useForm({
    initial: { password: '', confirmation: '' },
    rules: RULES,
    validateAll: (values) =>
      values.confirmation && values.confirmation !== values.password
        ? { confirmation: 'The passwords do not match' }
        : {},
    onSubmit: async (values) => {
      await authApi.confirmPasswordReset(token, values.password)
      setDone(true)
      // Long enough to read the line above before the login screen replaces it.
      setTimeout(() => navigate('/login', { replace: true }), 2500)
    },
  })

  if (!token) {
    return (
      <>
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-neutral-600">Link incomplete</h1>
        </header>
        <p className="text-center text-sm text-neutral-500">
          This page needs the link from the email, which carries the token that
          authorises the change. Ask for a new one and open it directly.
        </p>
        <Link
          to="/forgot-password"
          className="text-brand-600 mt-6 block text-center text-sm font-medium hover:underline"
        >
          Ask for a new link
        </Link>
      </>
    )
  }

  if (done) {
    return (
      <>
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-neutral-600">Password changed</h1>
        </header>
        <p role="status" className="text-center text-sm text-neutral-500">
          Every session was signed out, including this browser. Taking you to the login
          screen.
        </p>
      </>
    )
  }

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">Choose a new password</h1>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="New password:"
          type="password"
          autoComplete="new-password"
          required
          hint={`At least ${LIMITS.password.min} characters`}
          {...form.field('password')}
        />

        <Input
          label="Confirm password:"
          type="password"
          autoComplete="new-password"
          required
          {...form.field('confirmation')}
          error={
            form.errors.confirmation ??
            (form.touched.confirmation &&
            form.values.confirmation &&
            form.values.confirmation !== form.values.password
              ? 'The passwords do not match'
              : undefined)
          }
        />

        {form.formError && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {form.formError}
          </p>
        )}

        <Button type="submit" loading={form.submitting} className="mt-2 w-full py-3">
          Change password
        </Button>
      </form>
    </>
  )
}
