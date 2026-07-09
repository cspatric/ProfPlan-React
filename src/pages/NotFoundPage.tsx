import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
      <p className="text-sm font-medium text-indigo-600">404</p>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Página não encontrada</h1>
      <Link to="/" className="mt-2 text-sm font-medium text-indigo-600 hover:underline">
        Voltar ao início
      </Link>
    </div>
  )
}
