import { Link, useParams } from 'react-router-dom'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { DocumentUploadForm } from '@/features/documents/components/DocumentUploadForm'
import { StatusBadge } from '@/features/documents/components/StatusBadge'
import { useSubjectDocuments } from '@/features/documents/useSubjectDocuments'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { useSubjectPlans } from '@/features/plans/useSubjectPlans'
import { PlanosGeraisSection } from '@/features/subjects/components/PlanosGeraisSection'
import { useSubject } from '@/features/subjects/useSubject'

export function SubjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const subjectId = id ?? ''

  const { subject, carregando: carregandoSubject, erro: erroSubject } = useSubject(subjectId)
  const { todos: todosPlanos, doSubject: planosDaMateria, carregando: carregandoPlanos } =
    useSubjectPlans(subjectId)
  const { documents, carregando: carregandoDocs, upload, enviando } =
    useSubjectDocuments(subjectId)

  if (erroSubject) {
    return (
      <div>
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {erroSubject}
        </p>
        <Link to="/subjects" className="mt-4 inline-block text-sm text-indigo-600 hover:underline">
          Voltar para Matérias
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Link
          to="/subjects"
          className="text-xs text-neutral-500 hover:text-indigo-600 hover:underline"
        >
          ← Matérias
        </Link>

        {carregandoSubject ? (
          <Skeleton className="mt-2 h-7 w-64" />
        ) : (
          <h1 className="mt-1 text-lg font-bold text-indigo-500">{subject?.name}</h1>
        )}
      </div>

      <PlanosGeraisSection planos={todosPlanos} carregando={carregandoPlanos} />

      <section>
        <div className="flex items-center justify-between gap-4">
          <SectionTitle>Meus Planos de Estudo</SectionTitle>

          <Link
            to={`/subjects/${subjectId}/planos/novo`}
            className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Criar Plano
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {carregandoPlanos ? (
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-20" />)
          ) : planosDaMateria.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Nenhum plano de estudo criado ainda para esta matéria.
            </p>
          ) : (
            planosDaMateria.map((plano, i) => (
              <Link
                key={plano.id}
                to={`/subjects/${subjectId}/planos/${plano.id}`}
                className="transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <PlanCard plano={plano} indice={i} />
              </Link>
            ))
          )}
        </div>
      </section>

      <section>
        <SectionTitle>Documentos da matéria</SectionTitle>
        <p className="mt-1 text-xs text-neutral-500">
          Material de referência que a IA pode usar para gerar planos (RAG).
        </p>

        <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_360px]">
          {carregandoDocs ? (
            <Skeleton className="h-24" />
          ) : documents.length === 0 ? (
            <p className="rounded-lg bg-white p-4 text-sm text-neutral-500 shadow-sm">
              Nenhum documento anexado ainda.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-white px-4 py-3 shadow-sm"
                >
                  <span className="truncate text-sm text-neutral-800">{doc.title}</span>
                  <StatusBadge status={doc.status} />
                </li>
              ))}
            </ul>
          )}

          <DocumentUploadForm enviando={enviando} onEnviar={upload} />
        </div>
      </section>
    </div>
  )
}
