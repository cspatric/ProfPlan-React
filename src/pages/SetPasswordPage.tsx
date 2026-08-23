import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/features/auth/useAuth'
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
 * Setting the first password, or changing the one there is.
 *
 * Both live on one screen because they are the same act from the person's
 * side. What differs is what the backend asks for: an account that arrived
 * through Google has no current password to prove, and asking for one it never
 * had would make the first one impossible to set.
 */
export function SetPasswordPage() {
  const { t } = useTranslation()
  const { user, setPassword } = useAuth()
  const navigate = useNavigate()

  const changing = user?.hasPassword ?? true

  const form = useForm({
    initial: { current: '', password: '', confirmation: '' },
    rules: changing ? { ...RULES, current: required('fields.currentPassword') } : RULES,
    validateAll: (values) =>
      values.confirmation && values.confirmation !== values.password
        ? { confirmation: { key: 'validation.passwordsDoNotMatch' } }
        : {},
    onSubmit: async (values) => {
      const sessionEnded = await setPassword({
        password: values.password,
        currentPassword: changing ? values.current : undefined,
      })
      // A change ends every session, this one included, which is the point of
      // it: whoever asks for a new password may be locking someone else out.
      navigate(sessionEnded ? '/login' : '/profile', { replace: true })
    },
  })

  return (
    <section className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
        {changing ? t('auth.changeYourPassword') : t('auth.setAPassword')}
      </h1>
      <p className="mt-1 text-sm text-neutral-500">
        {changing ? t('auth.changeHint') : t('auth.setHint')}
      </p>

      <form onSubmit={form.handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        {changing && (
          <Input
            label={t('auth.currentPasswordLabel')}
            type="password"
            autoComplete="current-password"
            required
            {...form.field('current')}
          />
        )}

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

        <div className="mt-2 flex gap-3">
          <Button type="submit" loading={form.submitting}>
            {changing ? t('auth.changePassword') : t('auth.setPassword')}
          </Button>
          <Button type="button" variant="ghost" onClick={() => navigate(-1)}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </section>
  )
}
