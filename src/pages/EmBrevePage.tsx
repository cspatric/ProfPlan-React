import { Link } from 'react-router-dom'

/**
 * Placeholder reutilizavel para telas ainda nao implementadas.
 * Evita que links do nav caiam no 404 enquanto a feature nao existe.
 */
export function EmBrevePage({ titulo }: { titulo: string }) {
  return (
    <section className="flex flex-col items-start gap-2">
      <h1 className="text-lg font-bold text-indigo-500">{titulo}</h1>
      <p className="text-sm text-neutral-500">Esta tela ainda está em construção.</p>

      <Link to="/subjects" className="mt-2 text-sm font-medium text-indigo-600 hover:underline">
        Voltar para Subjects
      </Link>
    </section>
  )
}
