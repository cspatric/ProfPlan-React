import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GoogleSignInButton } from '@/features/auth/GoogleSignInButton'
import { useAuth } from '@/features/auth/useAuth'
import { useForm } from '@/lib/useForm'
import { all, email, required } from '@/lib/validation'

type LocationState = { from?: { pathname: string } }

const RULES = {
  email: all(required('fields.email'), email),
  // No length rule on sign in: the requirement applies to new passwords, and
  // telling someone their existing one is too short is both wrong and useless.
  password: required('fields.password'),
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const { t } = useTranslation()

  // The Google callback cannot render a message: it is a redirect. When it
  // refuses, it sends the browser back here with a flag, and this is where the
  // person finds out why they are still on the sign-in page.
  const googleFailed = params.get('oauth') === 'failed'

  const destination = (location.state as LocationState | null)?.from?.pathname ?? '/'

  const form = useForm({
    initial: { email: '', password: '' },
    rules: RULES,
    onSubmit: async (values) => {
      await login({ email: values.email.trim(), password: values.password })
      navigate(destination, { replace: true })
    },
  })

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">{t('auth.welcome')}</h1>
        <p className="mt-1 text-sm text-neutral-500">{t('auth.signInToAccount')}</p>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label={t('auth.emailLabel')}
          type="email"
          autoComplete="email"
          required
          {...form.field('email')}
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label={t('auth.passwordLabel')}
            type="password"
            autoComplete="current-password"
            required
            {...form.field('password')}
          />

          <Link
            to="/forgot-password"
            className="hover:text-brand-600 self-end text-xs text-neutral-500 hover:underline"
          >
            {t('auth.forgotMyPassword')}
          </Link>
        </div>

        {form.formError && (
          <Alert>{form.formError}</Alert>
        )}

        <Button type="submit" loading={form.submitting} className="mt-2 w-full py-3">
          {t('auth.signIn')}
        </Button>
      </form>

      {googleFailed && (
        <Alert className="mt-4">{t('auth.googleFailed')}</Alert>
      )}

      <GoogleSignInButton label={t('auth.signInWithGoogle')} />
    </>
  )
}
