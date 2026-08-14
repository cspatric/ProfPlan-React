import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { authApi } from '@/features/auth/api'
import { useForm } from '@/lib/useForm'
import { all, email, required } from '@/lib/validation'

const RULES = { email: all(required('The email'), email) }

/**
 * Asks for a reset link.
 *
 * The confirmation says the same thing whether or not the address has an
 * account, because the backend answers identically on purpose: a screen that
 * said "no account with that email" would turn this form into a way to find
 * out who is registered here.
 */
export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)

  const form = useForm({
    initial: { email: '' },
    rules: RULES,
    onSubmit: async (values) => {
      await authApi.requestPasswordReset(values.email.trim())
      setSent(true)
    },
  })

  if (sent) {
    return (
      <>
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-neutral-600">Check your email</h1>
        </header>

        <p className="text-center text-sm text-neutral-500">
          If that address has an account, a link to choose a new password is on its way.
          It works once, and only for a short while.
        </p>

        <Link
          to="/login"
          className="text-brand-600 mt-6 block text-center text-sm font-medium hover:underline"
        >
          Back to login
        </Link>
      </>
    )
  }

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">Forgot password</h1>
        <p className="mt-1 text-sm text-neutral-500">
          We send a link to choose a new one
        </p>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Email:"
          type="email"
          autoComplete="email"
          required
          {...form.field('email')}
        />

        {form.formError && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {form.formError}
          </p>
        )}

        <Button type="submit" loading={form.submitting} className="mt-2 w-full py-3">
          Send the link
        </Button>
      </form>

      <Link
        to="/login"
        className="text-brand-600 mt-6 block text-center text-sm font-medium hover:underline"
      >
        Back to login
      </Link>
    </>
  )
}
