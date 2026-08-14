import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { iconUrl } from '@/features/catalogs/types'
import { useCatalogs } from '@/features/catalogs/useCatalogs'
import { DocumentsPanel } from '@/features/documents/components/DocumentsPanel'
import { useSubjectDocuments } from '@/features/documents/useSubjectDocuments'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { useSubjectPlans } from '@/features/plans/useSubjectPlans'
import { useSubject } from '@/features/subjects/useSubject'

export function SubjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const subjectId = id ?? ''

  const { subject, loading: loadingSubject, error: subjectError } = useSubject(subjectId)
  const { icons, colors } = useCatalogs()

  const icon = icons.find((entry) => entry.id === subject?.iconId)
  const color = colors.find((entry) => entry.id === subject?.colorId)
  const {
    forSubject: subjectPlans,
    loading: loadingPlans,
    remove: removePlan,
  } = useSubjectPlans(subjectId)
  const {
    documents,
    loading: loadingDocs,
    upload,
    uploading,
    remove: removeDocument,
  } = useSubjectDocuments(subjectId)

  const [planToDelete, setPlanToDelete] = useState<string | null>(null)

  if (subjectError) {
    return (
      <div>
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {subjectError}
        </p>
        <Link to="/subjects" className="text-brand-600 mt-4 inline-block text-sm hover:underline">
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
          className="hover:text-brand-600 text-xs text-neutral-500 hover:underline"
        >
          ← Subjects
        </Link>

        {loadingSubject ? (
          <Skeleton className="mt-2 h-7 w-64" />
        ) : (
          <div className="mt-1 flex items-center gap-3">
            {/* The same mark as on the card, so the two pages agree. */}
            {(icon || color) && (
              <span
                aria-hidden
                className="text-brand-600 bg-brand-50 grid size-10 shrink-0 place-items-center rounded-xl text-base font-semibold"
                style={color ? { backgroundColor: color.hex, color: '#1f2937' } : undefined}
              >
                {icon ? (
                  <img src={iconUrl(icon.filePath)} alt="" className="size-6" />
                ) : (
                  (subject?.name ?? '?').charAt(0).toUpperCase()
                )}
              </span>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              {subject?.name}
            </h1>
          </div>
        )}
      </div>

      {/*
        Plans take the page; the documents sit alongside as a rail. They are
        support for the plans rather than a second subject of their own, and
        the rail drops under the plans on a narrow screen.
      */}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <section>
          <div className="flex items-center justify-between gap-4">
            <SectionTitle>My Study Plans</SectionTitle>

            <Link
              to={`/subjects/${subjectId}/plans/new`}
              className="rounded-control bg-brand-500 hover:bg-brand-600 focus-visible:outline-brand-500 px-4 py-2 text-sm font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Create Plan
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {loadingPlans ? (
              Array.from({ length: 2 }, (_, i) => (
                <Skeleton key={i} className="rounded-card h-20" />
              ))
            ) : subjectPlans.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No study plans created yet for this subject.
              </p>
            ) : (
              subjectPlans.map((plan, i) => (
                <div key={plan.id} className="group relative">
                  <Link
                    to={`/subjects/${subjectId}/plans/${plan.id}`}
                    className="block transition hover:-translate-y-0.5"
                  >
                    <PlanCard plan={plan} index={i} />
                  </Link>

                  <DeleteButton
                    label="Delete this plan"
                    onClick={() => setPlanToDelete(plan.id)}
                    className="absolute top-2 right-2 text-white/70 opacity-0 transition group-hover:opacity-100 hover:bg-white/20 hover:text-white focus-visible:opacity-100"
                  />
                </div>
              ))
            )}
          </div>
        </section>

        <aside>
          <SectionTitle hint="Reference material the AI can use to generate plans (RAG).">
            Subject Documents
          </SectionTitle>

          <div className="mt-4">
            <DocumentsPanel
              documents={documents}
              loading={loadingDocs}
              uploading={uploading}
              onUpload={upload}
              onRemove={removeDocument}
            />
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={planToDelete !== null}
        title="Delete this study plan?"
        confirmLabel="Delete plan"
        onCancel={() => setPlanToDelete(null)}
        onConfirm={async () => {
          if (!planToDelete) return
          await removePlan(planToDelete)
          setPlanToDelete(null)
        }}
      >
        <p>
          Its modules and every activity the AI wrote for them go with it. The subject
          and its uploaded material stay.
        </p>
      </ConfirmDialog>
    </div>
  )
}
