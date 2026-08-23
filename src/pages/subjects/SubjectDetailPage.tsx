import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '@/components/ui/Alert'
import { BackLink } from '@/components/ui/BackLink'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { controlClass } from '@/components/ui/control-class'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { CalendarIcon, CheckIcon, FileTextIcon } from '@/components/ui/Icon'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { StatStrip } from '@/components/ui/StatStrip'
import { iconUrl } from '@/features/catalogs/types'
import { useTranslation } from 'react-i18next'
import { appearanceOf } from '@/features/catalogs/appearance'
import { useCatalogs } from '@/features/catalogs/useCatalogs'
import { DocumentsPanel } from '@/features/documents/components/DocumentsPanel'
import { useSubjectDocuments } from '@/features/documents/useSubjectDocuments'
import { useOverviewStats, scopeToSubject } from '@/features/overview/useOverviewStats'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { useSubjectPlans } from '@/features/plans/useSubjectPlans'
import { useSubject } from '@/features/subjects/useSubject'

export function SubjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const subjectId = id ?? ''

  const { subject, loading: loadingSubject, error: subjectError } = useSubject(subjectId)
  const { t } = useTranslation()
  const { icons, colors } = useCatalogs()

  const icon = icons.find((entry) => entry.id === subject?.iconId)
  // Three states, not two. A catalogue in flight is not a subject with no
  // colour, and treating it as one is what made this tile flash the brand
  // colour before settling on the real one.
  const appearance = appearanceOf(subject?.colorId, colors)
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
  const [planFilter, setPlanFilter] = useState('')

  // The strip is this subject's slice of the account-wide figures, not the
  // account's: on a subject page, "twelve plans" would be answering about a
  // screen the person is not looking at.
  const overview = useOverviewStats()
  const scoped = scopeToSubject(overview.plans, overview.documents, subjectId)
  const indexing = scoped.documents.filter(
    (document) => document.status === 'pending' || document.status === 'processing',
  ).length

  const figure = (value: number) => (overview.loading ? '—' : value)

  /*
    Filters on the code and on the dates as they are shown, because those are
    the only two things on the card: matching against the raw ISO string would
    mean "Mar" finds nothing while "03" finds everything.
  */
  const visiblePlans = subjectPlans.filter((plan) => {
    const query = planFilter.trim().toLowerCase()
    if (!query) return true
    const shown = [
      plan.id.replace(/-/g, '').slice(-4),
      plan.level ?? '',
      new Date(`${plan.startsAt}T12:00:00`).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
      }),
      new Date(`${plan.endsAt}T12:00:00`).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
      }),
    ]
    return shown.join(' ').toLowerCase().includes(query)
  })

  if (subjectError) {
    return (
      <div>
        <Alert>{subjectError}</Alert>
        <Link to="/subjects" className="text-brand-600 mt-4 inline-block text-sm hover:underline">
          {t('subjects.backToSubjects')}
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <BackLink to="/subjects">{t('subjects.count')}</BackLink>

        {loadingSubject ? (
          <Skeleton className="mt-4 h-7 w-64" />
        ) : (
          <div className="mt-4 flex items-center gap-3">
            {/* The same mark as on the card, so the two pages agree. */}
            {(icon || appearance.state !== 'none') && (
              <span
                aria-hidden
                className={`grid size-10 shrink-0 place-items-center rounded-xl text-base font-semibold ${
                  appearance.state === 'pending'
                    ? 'bg-neutral-200 text-neutral-500'
                    : 'text-brand-600 bg-brand-50'
                }`}
                style={
                  appearance.state === 'resolved'
                    ? { backgroundColor: appearance.hex, color: '#1f2937' }
                    : undefined
                }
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

      <StatStrip label={t('common.overview')}>
        <StatCard
          label={t('subjects.studyPlans')}
          value={figure(scoped.planCount)}
          hint={t('subjects.inThisSubject')}
          icon={<CalendarIcon className="size-4" />}
        />
        <StatCard
          label={t('subjects.running')}
          value={figure(scoped.runningThisWeek)}
          hint={t('subjects.thisWeek')}
          icon={<CheckIcon className="size-4" />}
        />
        <StatCard
          label={t('subjects.material')}
          value={figure(scoped.indexedCount)}
          hint={
            overview.loading
              ? t('subjects.indexed')
              : t('subjects.ofIndexed', { count: scoped.documentCount })
          }
          icon={<FileTextIcon className="size-4" />}
        />
        {/*
          Worth its own figure because it gates the product: the planner can
          only cite material that finished indexing, so a subject with three
          documents still processing will generate a thinner plan than the
          teacher expects, and nothing else on this screen says so at a glance.
        */}
        <StatCard
          label={t('subjects.indexing')}
          value={figure(indexing)}
          hint={t('subjects.stillProcessing')}
          icon={<FileTextIcon className="size-4" />}
        />
      </StatStrip>

      {/*
        Plans take the page; the documents sit alongside as a rail. They are
        support for the plans rather than a second subject of their own, and
        the rail drops under the plans on a narrow screen.
      */}
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionTitle>{t('plans.mine')}</SectionTitle>

            <div className="flex items-center gap-3">
              {/*
                Only worth showing once there is enough to sift through, and it
                filters what has already arrived rather than asking the server:
                the whole list is in memory anyway, because the plans endpoint
                does not take a subject_id.
              */}
              {subjectPlans.length > 2 && (
                <label className="w-40">
                  <span className="sr-only">{t('plans.filter')}</span>
                  <input
                    type="search"
                    value={planFilter}
                    onChange={(event) => setPlanFilter(event.target.value)}
                    placeholder={t('common.filter')}
                    className={controlClass()}
                  />
                </label>
              )}

              <Link
                to={`/subjects/${subjectId}/plans/new`}
                className="rounded-control bg-brand-500 hover:bg-brand-600 focus-visible:outline-brand-500 shrink-0 px-4 py-2 text-sm font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {t('plans.create')}
              </Link>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {loadingPlans ? (
              Array.from({ length: 2 }, (_, i) => (
                <Skeleton key={i} className="rounded-card h-24" />
              ))
            ) : subjectPlans.length === 0 ? (
              <p className="text-sm text-neutral-500">
                {t('plans.emptyForSubject')}
              </p>
            ) : visiblePlans.length === 0 ? (
              <p className="text-sm text-neutral-500">
                {t('plans.noMatch', { query: planFilter })}
              </p>
            ) : (
              visiblePlans.map((plan, i) => (
                <div key={plan.id} className="group relative">
                  <Link
                    to={`/subjects/${subjectId}/plans/${plan.id}`}
                    className="block transition hover:-translate-y-0.5"
                  >
                    <PlanCard plan={plan} index={i} />
                  </Link>

                  <DeleteButton
                    label={t('plans.deleteThis')}
                    onClick={() => setPlanToDelete(plan.id)}
                    className="absolute top-2 right-2 text-white/70 opacity-0 transition group-hover:opacity-100 hover:bg-white/20 hover:text-white focus-visible:opacity-100"
                  />
                </div>
              ))
            )}
          </div>
        </section>

        <aside>
          <SectionTitle hint={t('subjects.documentsHint')}>
            {t('subjects.documents')}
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
        title={t('plans.deleteConfirm')}
        confirmLabel="Delete plan"
        onCancel={() => setPlanToDelete(null)}
        onConfirm={async () => {
          if (!planToDelete) return
          await removePlan(planToDelete)
          setPlanToDelete(null)
        }}
      >
        <p>{t('plans.deleteHint')}</p>
      </ConfirmDialog>
    </div>
  )
}
