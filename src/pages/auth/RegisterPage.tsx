import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/features/auth/useAuth'
import { errorMessage } from '@/lib/error-message'

const MIN_PASSWORD = 8

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Field validation only shows up after the user has typed something,
  // so the form doesn't start out covered in red.
  const passwordError =
    password && password.length < MIN_PASSWORD ? `At least ${MIN_PASSWORD} characters` : undefined
  const confirmationError =
    confirmation && confirmation !== password ? 'Passwords do not match' : undefined
  const canSubmit = name && email && password.length >= MIN_PASSWORD && confirmation === password

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!canSubmit) return

    setError(null)
    setSubmitting(true)

    try {
      await register({ name, email, password })
      navigate('/', { replace: true })
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">Welcome</h1>
        <p className="mt-1 text-sm text-neutral-500">Create your account</p>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label="Name:"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Input
          label="Email:"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Password:"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          error={passwordError}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Input
          label="Confirm password:"
          type="password"
          autoComplete="new-password"
          required
          value={confirmation}
          error={confirmationError}
          onChange={(e) => setConfirmation(e.target.value)}
        />

        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <Button
          type="submit"
          loading={submitting}
          disabled={!canSubmit}
          className="mt-2 w-full py-3"
        >
          Create Account
        </Button>
      </form>
    </>
  )
}
