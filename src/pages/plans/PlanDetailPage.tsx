import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { Alert } from '@/components/ui/Alert'
import { BackLink } from '@/components/ui/BackLink'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { Skeleton } from '@/components/ui/Skeleton'
import { PlanTimeline } from '@/features/academic-items/components/PlanTimeline'
import { useAcademicItemsByPlan } from '@/features/academic-items/useAcademicItemsByPlan'
import { useModulesByPlan } from '@/features/modules/useModulesByPlan'
import { useSubjectPlans } from '@/features/plans/useSubjectPlans'
import { useSubject } from '@/features/subjects/useSubject'
import { formatDay } from '@/lib/date'

export function PlanDetailPage() {
  const { id, planId } = useParams<{ id: string; planId: string }>()
  const subjectId = id ?? ''

  const navigate = useNavigate()
  const { t } = useTranslation()
  const { subject } = useSubject(subjectId)
  const { remove: removePlan } = useSubjectPlans(subjectId)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const {
    modules,
    loading: loadingModules,
    drafting,
    gaveUp: noRoadmap,
  } = useModulesByPlan(planId ?? '')
  const { items, loading: loadingItems, gaveUp } = useAcademicItemsByPlan(modules)

  const loading = loadingModules || loadingItems
  const graded = items.filter((item) => item.isGraded).length

  return (
    <div className="flex flex-col gap-6">
      <div>
        <BackLink to={`/subjects/${subjectId}`}>{subject?.name ?? 'Subject'}</BackLink>
        <div className="mt-4 flex items-center gap-3">
          <h1 className="flex-1 text-2xl font-bold tracking-tight text-neutral-900">
            {subject?.name}
          </h1>
          <DeleteButton
            label={t('plans.deleteThis')}
            onClick={() => setConfirmingDelete(true)}
          />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
        <section className="rounded-card bg-surface p-5">
          {loading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="rounded-card h-14" />
              ))}
            </div>
          ) : noRoadmap ? (
            <Alert tone="warning">{t('plans.noRoadmap')}</Alert>
          ) : drafting ? (
            /*
              The plan exists and its roadmap does not yet: the planner runs in
              a worker and takes up to a minute. The page waits here rather
              than telling anyone to come back, and fills itself in.
            */
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <span
                aria-hidden
                className="border-brand-200 border-t-brand-500 size-7 animate-spin rounded-full border-2"
              />
              <p role="status" className="text-sm font-medium text-neutral-700">
                {t('plans.drafting')}
              </p>
              <p className="max-w-sm text-xs text-neutral-500">
                {t('plans.draftingHint')}
              </p>
            </div>
          ) : items.length === 0 && gaveUp ? (
            <p className="text-sm text-neutral-500">
              {t('plans.noActivities')}
            </p>
          ) : items.length === 0 ? (
            /*
              The modules exist and carry no items yet, which means the fan-out
              to the workers is still in flight. Saying so with a spinner is
              honest: the page is waiting on something that is coming, and the
              feed below refreshes on its own when it lands.
            */
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <span
                aria-hidden
                className="border-brand-200 border-t-brand-500 size-7 animate-spin rounded-full border-2"
              />
              <p role="status" className="text-sm text-neutral-600">
                {t('plans.writing')}
              </p>
              <p className="max-w-sm text-xs text-neutral-500">
                {t('plans.writingHint')}
              </p>
            </div>
          ) : (
            <PlanTimeline
              items={items}
              basePath={`/subjects/${subjectId}/plans/${planId}/items/`}
            />
          )}
        </section>

        {/* What the feed leaves out, so an entry can stay to one line. */}
        <aside className="flex flex-col gap-4">
          <div className="rounded-card bg-surface flex flex-col gap-3 p-5">
            <h2 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
              {t('plans.thisPlan')}
            </h2>

            {loading ? (
              <Skeleton className="h-16" />
            ) : (
              <dl className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">{t('plans.modules')}</dt>
                  <dd className="font-medium text-neutral-800">{modules.length}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">{t('plans.activities')}</dt>
                  <dd className="font-medium text-neutral-800">{items.length - graded}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-neutral-500">{t('plans.evaluations')}</dt>
                  <dd className="font-medium text-neutral-800">{graded}</dd>
                </div>
              </dl>
            )}
          </div>

          {modules.length > 0 && (
            <div className="rounded-card bg-surface flex flex-col gap-3 p-5">
              <h2 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
                {t('plans.modules')}
              </h2>
              <ol className="flex flex-col gap-2.5">
                {modules.map((module) => (
                  <li key={module.id} className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-neutral-800">
                      {module.title}
                    </span>
                    <span className="text-xs text-neutral-500">
                      {formatDay(module.startAt)} → {formatDay(module.endsAt)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmingDelete}
        title={t('plans.deleteConfirm')}
        confirmLabel="Delete plan"
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={async () => {
          await removePlan(planId ?? '')
          // Back to the subject: staying here would keep showing a plan that
          // no longer exists until something happened to reload it.
          navigate(`/subjects/${subjectId}`, { replace: true })
        }}
      >
        <p>{t('plans.deleteHint')}</p>
      </ConfirmDialog>
    </div>
  )
}
