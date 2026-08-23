import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GoogleSignInButton } from '@/features/auth/GoogleSignInButton'
import { useAuth } from '@/features/auth/useAuth'
import { useForm } from '@/lib/useForm'
import { LIMITS, all, email, maxLength, minLength, required } from '@/lib/validation'

const RULES = {
  name: all(required('fields.name'), maxLength(LIMITS.name.max, 'fields.name')),
  email: all(required('fields.email'), email),
  password: all(
    required('fields.password'),
    minLength(LIMITS.password.min, 'fields.password'),
    maxLength(LIMITS.password.max, 'fields.password'),
  ),
  confirmation: required('fields.confirmation'),
}

export function RegisterPage() {
  const { register } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()

  const form = useForm({
    initial: { name: '', email: '', password: '', confirmation: '' },
    rules: RULES,
    // Two fields, so it cannot live in either one's rules.
    validateAll: (values) =>
      values.confirmation && values.confirmation !== values.password
        ? { confirmation: { key: 'validation.passwordsDoNotMatch' } }
        : {},
    onSubmit: async (values) => {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      })
      navigate('/', { replace: true })
    },
  })

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">{t('auth.welcome')}</h1>
        <p className="mt-1 text-sm text-neutral-500">{t('auth.createYourAccount')}</p>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label={t('auth.nameLabel')}
          autoComplete="name"
          required
          maxLength={LIMITS.name.max}
          {...form.field('name')}
        />

        <Input
          label={t('auth.emailLabel')}
          type="email"
          autoComplete="email"
          required
          {...form.field('email')}
        />

        <Input
          label={t('auth.passwordLabel')}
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
          // Checked on blur like every other field, and again on submit by
          // `validateAll`, which is the one that sees both values.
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
          {t('auth.createAccount')}
        </Button>
      </form>

      <GoogleSignInButton label={t('auth.signUpWithGoogle')} />
    </>
  )
}
