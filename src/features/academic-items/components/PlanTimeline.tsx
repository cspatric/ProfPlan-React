import { Link } from 'react-router-dom'
import { ClipboardCheckIcon, FileTextIcon } from '@/components/ui/Icon'
import { formatDay, fromIso } from '@/lib/date'
import { isPending } from '../useAcademicItemsByPlan'
import type { PlanFeedItem } from '../useAcademicItemsByPlan'

type PlanTimelineProps = {
  items: PlanFeedItem[]
  /** Where an entry leads, e.g. `/subjects/x/plans/y/items/`. */
  basePath: string
}

function dayHeading(iso: string | null) {
  if (!iso) return 'No date scheduled'
  const date = fromIso(iso)
  const weekday = date?.toLocaleDateString('en-US', { weekday: 'long' }) ?? ''
  return weekday ? `${weekday}, ${formatDay(iso)}` : formatDay(iso)
}

/** A small spinner, for an activity the workers have not written yet. */
function PendingMark() {
  return (
    <span
      aria-hidden
      className="border-brand-200 border-t-brand-500 size-5 animate-spin rounded-full border-2"
    />
  )
}

/**
 * The plan as a feed: one entry per activity, module by module and in date
 * order inside each module.
 *
 * An entry says when, what kind, and stops there. The material itself lives
 * on the activity's own page, one click away, so the feed stays scannable no
 * matter how much the AI wrote. The title stays because an icon alone gives
 * nothing to choose between.
 *
 * An activity still in the generation queue is shown spinning rather than
 * blank: it is coming, and an empty row says nothing about that.
 */
export function PlanTimeline({ items, basePath }: PlanTimelineProps) {
  return (
    <ol className="flex flex-col">
      {items.map((item, index) => {
        const previous = items[index - 1]
        const startsModule = previous?.module.id !== item.module.id
        // The date heading repeats per module on purpose: a module boundary
        // restarts the reading, and a bare date under a new module header
        // would look like it belonged to the previous one.
        const startsDay = startsModule || previous?.startsAt !== item.startsAt
        const last = index === items.length - 1

        const pending = isPending(item)
        const failed = item.generationStatus === 'failed'
        const Icon = item.isGraded ? ClipboardCheckIcon : FileTextIcon

        return (
          <li key={item.id}>
            {startsModule && (
              <div className={`flex flex-col gap-0.5 pb-3 ${index > 0 ? 'pt-6' : ''}`}>
                <h3 className="text-sm font-bold text-neutral-800">{item.module.title}</h3>
                <p className="text-xs text-neutral-500">
                  {formatDay(item.module.startAt)} → {formatDay(item.module.endsAt)}
                </p>
              </div>
            )}

            {startsDay && (
              <p className="pt-1 pb-2 pl-14 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
                {dayHeading(item.startsAt)}
              </p>
            )}

            <div className="flex gap-4">
              {/* The rail: the mark for this entry, and the thread down to the
                  next one. The last entry ends the thread. */}
              <div className="flex flex-col items-center">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-full ${
                    failed
                      ? 'bg-amber-100 text-amber-700'
                      : pending
                        ? 'bg-brand-50'
                        : item.isGraded
                          ? 'bg-rose-100 text-rose-600'
                          : 'bg-brand-100 text-brand-600'
                  }`}
                >
                  {pending ? <PendingMark /> : <Icon className="size-5" />}
                </span>
                {!last && <span className="w-px flex-1 bg-neutral-200" />}
              </div>

              <Link
                to={`${basePath}${item.id}`}
                className="rounded-card hover:bg-surface-muted focus-visible:outline-brand-500 mb-3 min-w-0 flex-1 px-3 py-2 transition focus-visible:outline focus-visible:outline-2"
              >
                <p className="truncate text-sm font-semibold text-neutral-800">
                  {item.title}
                </p>
                <p className="mt-0.5 truncate text-xs text-neutral-500">
                  {item.isGraded ? 'Evaluation' : 'Activity'}
                  {pending && ' · being written'}
                  {failed && ' · generation failed'}
                </p>
              </Link>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
