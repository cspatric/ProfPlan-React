import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { authApi } from '@/features/auth/api'
import { useForm } from '@/lib/useForm'
import { all, email, required } from '@/lib/validation'

const RULES = { email: all(required('fields.email'), email) }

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

  const { t } = useTranslation()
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
          <h1 className="text-3xl font-bold text-neutral-600">{t('auth.checkEmail')}</h1>
        </header>

        <p className="text-center text-sm text-neutral-500">
          {t('auth.checkEmailHintFull')}
        </p>

        <Link
          to="/login"
          className="text-brand-600 mt-6 block text-center text-sm font-medium hover:underline"
        >
          {t('auth.backToLogin')}
        </Link>
      </>
    )
  }

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">{t('auth.forgotTitle')}</h1>
        <p className="mt-1 text-sm text-neutral-500">{t('auth.forgotHint')}</p>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label={t('auth.emailLabel')}
          type="email"
          autoComplete="email"
          required
          {...form.field('email')}
        />

        {form.formError && (
          <Alert>{form.formError}</Alert>
        )}

        <Button type="submit" loading={form.submitting} className="mt-2 w-full py-3">
          {t('auth.sendTheLink')}
        </Button>
      </form>

      <Link
        to="/login"
        className="text-brand-600 mt-6 block text-center text-sm font-medium hover:underline"
      >
        {t('auth.backToLogin')}
      </Link>
    </>
  )
}
