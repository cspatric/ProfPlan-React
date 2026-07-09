import { Link } from 'react-router-dom'

/**
 * Placeholder: the recovery flow depends on a backend endpoint.
 * Exists so the "Forgot my password" link doesn't fall through to the 404.
 */
export function ForgotPasswordPage() {
  return (
    <>
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">Forgot Password</h1>
        <p className="mt-1 text-sm text-neutral-500">Coming soon</p>
      </header>

      <p className="text-center text-sm text-neutral-500">
        We're still building this flow.
      </p>

      <Link
        to="/login"
        className="mt-6 block text-center text-sm font-medium text-indigo-600 hover:underline"
      >
        Back to login
      </Link>
    </>
  )
}
