import { Link, useParams } from 'react-router-dom'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { DocumentUploadForm } from '@/features/documents/components/DocumentUploadForm'
import { StatusBadge } from '@/features/documents/components/StatusBadge'
import { useSubjectDocuments } from '@/features/documents/useSubjectDocuments'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { useSubjectPlans } from '@/features/plans/useSubjectPlans'
import { GeneralPlansSection } from '@/features/subjects/components/GeneralPlansSection'
import { useSubject } from '@/features/subjects/useSubject'

export function SubjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const subjectId = id ?? ''

  const { subject, loading: loadingSubject, error: subjectError } = useSubject(subjectId)
  const { all: allPlans, forSubject: subjectPlans, loading: loadingPlans } =
    useSubjectPlans(subjectId)
  const { documents, loading: loadingDocs, upload, uploading } =
    useSubjectDocuments(subjectId)

  if (subjectError) {
    return (
      <div>
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {subjectError}
        </p>
        <Link to="/subjects" className="mt-4 inline-block text-sm text-indigo-600 hover:underline">
          Back to Subjects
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
          ← Subjects
        </Link>

        {loadingSubject ? (
          <Skeleton className="mt-2 h-7 w-64" />
        ) : (
          <h1 className="mt-1 text-lg font-bold text-indigo-500">{subject?.name}</h1>
        )}
      </div>

      <GeneralPlansSection plans={allPlans} loading={loadingPlans} />

      <section>
        <div className="flex items-center justify-between gap-4">
          <SectionTitle>My Study Plans</SectionTitle>

          <Link
            to={`/subjects/${subjectId}/plans/new`}
            className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            Create Plan
          </Link>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loadingPlans ? (
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-20" />)
          ) : subjectPlans.length === 0 ? (
            <p className="text-sm text-neutral-500">
              No study plans created yet for this subject.
            </p>
          ) : (
            subjectPlans.map((plan, i) => (
              <Link
                key={plan.id}
                to={`/subjects/${subjectId}/plans/${plan.id}`}
                className="transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <PlanCard plan={plan} index={i} />
              </Link>
            ))
          )}
        </div>
      </section>

      <section>
        <SectionTitle>Subject Documents</SectionTitle>
        <p className="mt-1 text-xs text-neutral-500">
          Reference material the AI can use to generate plans (RAG).
        </p>

        <div className="mt-3 grid gap-6 lg:grid-cols-[1fr_360px]">
          {loadingDocs ? (
            <Skeleton className="h-24" />
          ) : documents.length === 0 ? (
            <p className="rounded-lg bg-white p-4 text-sm text-neutral-500 shadow-sm">
              No documents attached yet.
            </p>
          ) : (
            <ul className="flex max-h-80 flex-col gap-2 overflow-y-auto pr-1">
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

          <DocumentUploadForm uploading={uploading} onUpload={upload} />
        </div>
      </section>
    </div>
  )
}
