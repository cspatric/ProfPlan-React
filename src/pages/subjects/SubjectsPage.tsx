import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { CalendarIcon, CheckIcon, ClipboardCheckIcon, FileTextIcon } from '@/components/ui/Icon'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { useTranslation } from 'react-i18next'
import { StatStrip } from '@/components/ui/StatStrip'
import { useCatalogs } from '@/features/catalogs/useCatalogs'
import { useOverviewStats } from '@/features/overview/useOverviewStats'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { useSubjectsPage } from '@/features/subjects/useSubjectsPage'
import type { Subject } from '@/features/subjects/types'

export function SubjectsPage() {
  const { subjects, loading, error, remove } = useSubjectsPage()
  // The cards carry ids, not colours; these resolve them.
  const { icons, colors } = useCatalogs()
  const stats = useOverviewStats()
  const [pendingDelete, setPendingDelete] = useState<Subject | null>(null)
  const { t } = useTranslation()

  if (error) {
    return (
      <Alert>{error}</Alert>
    )
  }

  // An em dash until the figure is known, rather than a zero: a zero is a
  // fact, and "you have no subjects" is not something to assert while the
  // request is still in flight.
  const figure = (value: number, pending: boolean) => (pending ? '—' : value)

  return (
    <section className="flex flex-col gap-8">
      <StatStrip label={t('common.overview')}>
        <StatCard
          label={t('subjects.count')}
          value={figure(subjects.length, loading)}
          hint="in total"
          icon={<ClipboardCheckIcon className="size-4" />}
        />
        <StatCard
          label={t('subjects.studyPlans')}
          value={figure(stats.planCount, stats.loading)}
          hint="in total"
          icon={<CalendarIcon className="size-4" />}
        />
        <StatCard
          label={t('subjects.running')}
          value={figure(stats.runningThisWeek, stats.loading)}
          hint="this week"
          icon={<CheckIcon className="size-4" />}
        />
        <StatCard
          label={t('subjects.material')}
          value={figure(stats.indexedCount, stats.loading)}
          hint={stats.loading ? 'indexed' : `of ${stats.documentCount} indexed`}
          icon={<FileTextIcon className="size-4" />}
        />
      </StatStrip>

      <div>
        <div className="flex items-center justify-between gap-4">
          <SectionTitle>{t('subjects.mine')}</SectionTitle>

          <Link
            to="/subjects/new"
            className="rounded-control bg-brand-500 hover:bg-brand-600 focus-visible:outline-brand-500 px-4 py-2 text-sm font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {t('subjects.create')}
          </Link>
        </div>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="rounded-card h-44" />)
          ) : subjects.length === 0 ? (
            <p className="text-sm text-neutral-500">
              {t('subjects.empty')}
            </p>
          ) : (
            subjects.map((subject) => (
              // The delete button sits over the card rather than inside it: the
              // whole card is a link, and a button inside a link is a click the
              // browser resolves as it pleases.
              <div key={subject.id} className="group relative">
                <Link
                  to={`/subjects/${subject.id}`}
                  className="block transition hover:-translate-y-0.5"
                >
                  <SubjectCard subject={subject} icons={icons} colors={colors} />
                </Link>

                {/*
                  It sits on the subject's own colour, which can be anything
                  from a near-white yellow to the deep violet fallback, so it
                  carries its own light chip rather than trusting the fill
                  behind it: a white glyph would vanish on the pastels and a
                  grey one on the violet.
                */}
                <DeleteButton
                  label={`Delete ${subject.name}`}
                  onClick={() => setPendingDelete(subject)}
                  className="absolute top-3 right-3 bg-white/75 text-neutral-600 opacity-0 backdrop-blur-sm transition group-hover:opacity-100 hover:bg-white hover:text-red-600 focus-visible:opacity-100"
                />
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete ${pendingDelete?.name ?? 'subject'}?`}
        confirmLabel="Delete subject"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return
          await remove(pendingDelete.id)
          setPendingDelete(null)
        }}
      >
        <p>{t('subjects.deleteHint')}</p>
        <p className="mt-2">{t('subjects.deleteUndone')}</p>
      </ConfirmDialog>
    </section>
  )
}
