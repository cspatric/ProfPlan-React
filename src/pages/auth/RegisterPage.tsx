import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { GoogleSignInButton } from '@/features/auth/GoogleSignInButton'
import { useAuth } from '@/features/auth/useAuth'
import { useForm } from '@/lib/useForm'
import { LIMITS, all, email, maxLength, minLength, required } from '@/lib/validation'

const RULES = {
  name: all(required('Your name'), maxLength(LIMITS.name.max, 'Your name')),
  email: all(required('The email'), email),
  password: all(
    required('The password'),
    minLength(LIMITS.password.min, 'The password'),
    maxLength(LIMITS.password.max, 'The password'),
  ),
  confirmation: required('The confirmation'),
}

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const form = useForm({
    initial: { name: '', email: '', password: '', confirmation: '' },
    rules: RULES,
    // Two fields, so it cannot live in either one's rules.
    validateAll: (values) =>
      values.confirmation && values.confirmation !== values.password
        ? { confirmation: 'The passwords do not match' }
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
        <h1 className="text-3xl font-bold text-neutral-600">Welcome</h1>
        <p className="mt-1 text-sm text-neutral-500">Create your account</p>
      </header>

      <form onSubmit={form.handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Name:"
          autoComplete="name"
          required
          maxLength={LIMITS.name.max}
          {...form.field('name')}
        />

        <Input
          label="Email:"
          type="email"
          autoComplete="email"
          required
          {...form.field('email')}
        />

        <Input
          label="Password:"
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
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {form.formError}
          </p>
        )}

        <Button type="submit" loading={form.submitting} className="mt-2 w-full py-3">
          Create Account
        </Button>
      </form>

      <GoogleSignInButton label="Sign up with Google" />
    </>
  )
}
