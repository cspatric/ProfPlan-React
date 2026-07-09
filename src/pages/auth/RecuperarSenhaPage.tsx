import { Link } from 'react-router-dom'

/**
 * Placeholder: o fluxo de recuperacao depende de endpoint no backend.
 * Existe para que o link "Esqueci minha senha" nao caia no 404.
 */
export function RecuperarSenhaPage() {
  return (
    <>
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">Recuperar senha</h1>
        <p className="mt-1 text-sm text-neutral-500">Em breve</p>
      </header>

      <p className="text-center text-sm text-neutral-500">
        Ainda estamos preparando este fluxo.
      </p>

      <Link
        to="/login"
        className="mt-6 block text-center text-sm font-medium text-indigo-600 hover:underline"
      >
        Voltar para o login
      </Link>
    </>
  )
}
