import { Link } from 'react-router-dom'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { PlanosGeraisSection } from '@/features/subjects/components/PlanosGeraisSection'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { useSubjectsPage } from '@/features/subjects/useSubjectsPage'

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
      <PlanosGeraisSection planos={planos} carregando={carregando} />

      <section>
        <div className="flex items-center justify-between gap-4">
          <SectionTitle>My Subjects</SectionTitle>

          <Link
            to="/subjects/nova"
            className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Create Subject
          </Link>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {carregando ? (
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-32" />)
          ) : subjects.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Você ainda não tem disciplinas. Crie a primeira.
            </p>
          ) : (
            subjects.map((subject) => (
              <Link
                key={subject.id}
                to={`/subjects/${subject.id}`}
                className="transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <SubjectCard subject={subject} />
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
