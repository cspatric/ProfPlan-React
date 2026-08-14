import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GoogleSignInButton } from '@/features/auth/GoogleSignInButton'
import { useAuth } from '@/features/auth/useAuth'
import { useForm } from '@/lib/useForm'
import { all, email, required } from '@/lib/validation'

type LocationState = { from?: { pathname: string } }

const RULES = {
  email: all(required('The email'), email),
  // No length rule on sign in: the requirement applies to new passwords, and
  // telling someone their existing one is too short is both wrong and useless.
  password: required('The password'),
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()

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
        <h1 className="text-3xl font-bold text-neutral-600">Welcome</h1>
        <p className="mt-1 text-sm text-neutral-500">Sign in to your account</p>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Email:"
          type="email"
          autoComplete="email"
          required
          {...form.field('email')}
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label="Password:"
            type="password"
            autoComplete="current-password"
            required
            {...form.field('password')}
          />

          <Link
            to="/forgot-password"
            className="hover:text-brand-600 self-end text-xs text-neutral-500 hover:underline"
          >
            Forgot my password
          </Link>
        </div>

        {form.formError && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {form.formError}
          </p>
        )}

        <Button type="submit" loading={form.submitting} className="mt-2 w-full py-3">
          Sign In
        </Button>
      </form>

      {googleFailed && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          We could not sign you in with Google. If this address already has an account
          here, sign in with your password instead.
        </p>
      )}

      <GoogleSignInButton label="Sign in with Google" />
    </>
  )
}
