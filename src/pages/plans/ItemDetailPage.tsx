import { Link, useParams } from 'react-router-dom'
import { ClipboardCheckIcon, DownloadIcon, FileTextIcon } from '@/components/ui/Icon'
import { Markdown } from '@/components/ui/Markdown'
import { Skeleton } from '@/components/ui/Skeleton'
import { SourcesPanel } from '@/features/academic-items/components/SourcesPanel'
import { useAcademicItem } from '@/features/academic-items/useAcademicItem'
import { isPending } from '@/features/academic-items/useAcademicItemsByPlan'
import { useItemSources } from '@/features/academic-items/useItemSources'
import { useModulesByPlan } from '@/features/modules/useModulesByPlan'
import { useSubject } from '@/features/subjects/useSubject'
import { formatDay } from '@/lib/date'

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-neutral-500">{label}</dt>
      <dd className="text-sm text-neutral-800">{children}</dd>
    </div>
  )
}

/**
 * One activity: the material itself, and beside it everything the feed left
 * out.
 *
 * The generated body is plain text from the model, so it is rendered
 * pre-wrapped rather than as markdown: showing the source honestly beats
 * half-parsing it into something that looks formatted but drops content.
 */
export function ItemDetailPage() {
  const { id, planId, itemId } = useParams<{
    id: string
    planId: string
    itemId: string
  }>()
  const subjectId = id ?? ''

  const { subject } = useSubject(subjectId)
  const { item, loading, error } = useAcademicItem(itemId ?? '')
  const { modules } = useModulesByPlan(planId ?? '')
  // Only once the material exists: the sources are written at the same moment
  // as the body, so asking earlier would answer "none" about an activity that
  // is still being written.
  const { sources, loaded } = useItemSources(itemId ?? '', Boolean(item?.content))

  const module = modules.find((m) => m.id === item?.moduleId) ?? null
  const Icon = item?.isGraded ? ClipboardCheckIcon : FileTextIcon

  if (error) {
    return (
      <div>
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
        <Link
          to={`/subjects/${subjectId}/plans/${planId}`}
          className="text-brand-600 mt-4 inline-block text-sm hover:underline"
        >
          Back to the plan
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to={`/subjects/${subjectId}/plans/${planId}`}
          className="hover:text-brand-600 text-xs text-neutral-500 hover:underline"
        >
          ← {subject?.name ?? 'Plan'}
        </Link>

        {loading ? (
          <Skeleton className="mt-2 h-8 w-80" />
        ) : (
          <div className="mt-1 flex items-center gap-3">
            <span
              className={`grid size-10 shrink-0 place-items-center rounded-full ${
                item?.isGraded ? 'bg-rose-100 text-rose-600' : 'bg-brand-100 text-brand-600'
              }`}
            >
              <Icon className="size-5" />
            </span>
            <h1 className="flex-1 text-2xl font-bold tracking-tight text-neutral-900">
              {item?.title}
            </h1>

            {/*
              A plain link, not a fetch: the session is a cookie, so the
              browser downloads the file itself and shows its own progress.
              Only offered once there is material, because the endpoint has
              nothing to lay out before that.
            */}
            {item?.content && (
              <a
                href={`${import.meta.env.VITE_API_URL ?? ''}/academic-items/${item.id}/handout.pdf`}
                className="rounded-control bg-brand-500 hover:bg-brand-600 focus-visible:outline-brand-500 inline-flex shrink-0 items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <DownloadIcon className="size-4" />
                Download PDF
              </a>
            )}
          </div>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
        <article className="rounded-card bg-surface p-6">
          {loading ? (
            <div className="flex flex-col gap-3">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-4" />
              ))}
            </div>
          ) : item?.content ? (
            <Markdown>{item.content}</Markdown>
          ) : item && isPending(item) ? (
            // Still in the queue. The hook keeps checking, so this resolves
            // into the material without the page being reloaded.
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <span
                aria-hidden
                className="border-brand-200 border-t-brand-500 size-7 animate-spin rounded-full border-2"
              />
              <p role="status" className="text-sm font-medium text-neutral-700">
                {item.generationStatus === 'processing'
                  ? 'Writing this activity now.'
                  : 'This activity is in the queue.'}
              </p>
              <p className="max-w-sm text-xs text-neutral-500">
                Every activity in the plan is written separately, so they arrive one by
                one. You can carry on elsewhere: this page fills itself in when the
                material is ready, without being reloaded.
              </p>
            </div>
          ) : item?.generationStatus === 'failed' ? (
            <p className="rounded-control bg-amber-50 px-4 py-3 text-sm text-amber-800">
              The AI could not write this activity. The rest of the plan is unaffected,
              and its place in the plan is still on the right; only the material is
              missing. Creating the plan again is what produces it.
            </p>
          ) : (
            // Neither queued nor failed: an item that was never given material,
            // which is what an entry added by hand looks like.
            <div className="flex flex-col gap-2 py-8">
              <p className="text-sm font-medium text-neutral-700">
                Nothing written for this activity yet.
              </p>
              <p className="max-w-md text-sm text-neutral-500">
                It has its place in the plan, on the right, but no material of its own.
                Activities added by hand start out this way.
              </p>
            </div>
          )}
        </article>

        <div className="flex flex-col gap-6">
          <aside className="rounded-card bg-surface flex flex-col gap-4 p-5">
            <h2 className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
              About this activity
            </h2>

            {loading ? (
              <Skeleton className="h-40" />
            ) : (
              <dl className="flex flex-col gap-3.5">
                <Row label="Type">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      item?.isGraded
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-brand-100 text-brand-700'
                    }`}
                  >
                    {item?.isGraded ? 'Evaluation' : 'Activity'}
                  </span>
                </Row>

                <Row label="Date">
                  {item?.startsAt
                    ? item.endsAt && item.endsAt !== item.startsAt
                      ? `${formatDay(item.startsAt)} → ${formatDay(item.endsAt)}`
                      : formatDay(item.startsAt)
                    : 'Not scheduled'}
                </Row>

                {module && (
                  <Row label="Module">
                    <span className="block">{module.title}</span>
                    <span className="text-xs text-neutral-500">
                      {formatDay(module.startAt)} → {formatDay(module.endsAt)}
                    </span>
                  </Row>
                )}

                {subject && <Row label="Subject">{subject.name}</Row>}

                {item?.description && <Row label="Summary">{item.description}</Row>}
              </dl>
            )}
          </aside>

          {/* Only for material the AI wrote. A hand-made activity has no
              sources and never claimed to, so saying "no source document"
              about it would answer a question nobody asked. */}
          {item?.generationStatus && <SourcesPanel sources={sources} loaded={loaded} />}
        </div>
      </div>
    </div>
  )
}
