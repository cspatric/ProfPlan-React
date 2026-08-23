import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { authApi } from '@/features/auth/api'
import { useForm } from '@/lib/useForm'
import { LIMITS, all, maxLength, minLength, required } from '@/lib/validation'

const RULES = {
  password: all(
    required('fields.password'),
    minLength(LIMITS.password.min, 'fields.password'),
    maxLength(LIMITS.password.max, 'fields.password'),
  ),
  confirmation: required('fields.confirmation'),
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

  const { t } = useTranslation()
  const form = useForm({
    initial: { password: '', confirmation: '' },
    rules: RULES,
    validateAll: (values) =>
      values.confirmation && values.confirmation !== values.password
        ? { confirmation: { key: 'validation.passwordsDoNotMatch' } }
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
          <h1 className="text-3xl font-bold text-neutral-600">{t('auth.linkIncomplete')}</h1>
        </header>
        <p className="text-center text-sm text-neutral-500">
          {t('auth.linkIncompleteHintFull')}
        </p>
        <Link
          to="/forgot-password"
          className="text-brand-600 mt-6 block text-center text-sm font-medium hover:underline"
        >
          {t('auth.askNewLink')}
        </Link>
      </>
    )
  }

  if (done) {
    return (
      <>
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold text-neutral-600">{t('auth.passwordChanged')}</h1>
        </header>
        <p role="status" className="text-center text-sm text-neutral-500">
          {t('auth.passwordChangedHintFull')}
        </p>
      </>
    )
  }

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">{t('auth.chooseNewPassword')}</h1>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label={t('auth.newPasswordLabel')}
          type="password"
          autoComplete="new-password"
          required
          hint={`At least ${LIMITS.password.min} characters`}
          {...form.field('password')}
        />

        <Input
          label={t('auth.confirmLabel')}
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
          <Alert>{form.formError}</Alert>
        )}

        <Button type="submit" loading={form.submitting} className="mt-2 w-full py-3">
          {t('auth.changePassword')}
        </Button>
      </form>
    </>
  )
}
