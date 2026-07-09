import { Link } from 'react-router-dom'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { TeachingPlanCard } from '@/features/subjects/components/TeachingPlanCard'
import { useSubjectsPage } from '@/features/subjects/useSubjectsPage'

function Titulo({ children }: { children: string }) {
  return <h2 className="text-lg font-bold text-indigo-500">{children}</h2>
}

function Esqueleto({ className }: { className: string }) {
  return <div aria-hidden className={`animate-pulse rounded-lg bg-neutral-200 ${className}`} />
}

export function SubjectsPage() {
  const { subjects, planos, carregando, erro } = useSubjectsPage()

  if (erro) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        {erro}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <section>
        <Titulo>Geral</Titulo>

        {/* A faixa rola na horizontal quando os planos nao cabem. */}
        <div className="mt-3 flex gap-4 overflow-x-auto pb-2">
          {carregando
            ? Array.from({ length: 4 }, (_, i) => <Esqueleto key={i} className="h-22 w-64 shrink-0" />)
            : planos.map((plano) => <TeachingPlanCard key={plano.id} plano={plano} />)}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between gap-4">
          <Titulo>My Subjects</Titulo>

          <Link
            to="/subjects/nova"
            className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Create Subject
          </Link>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {carregando ? (
            Array.from({ length: 3 }, (_, i) => <Esqueleto key={i} className="h-32" />)
          ) : subjects.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Você ainda não tem disciplinas. Crie a primeira.
            </p>
          ) : (
            subjects.map((subject) => <SubjectCard key={subject.id} subject={subject} />)
          )}
        </div>
      </section>
    </div>
  )
}
