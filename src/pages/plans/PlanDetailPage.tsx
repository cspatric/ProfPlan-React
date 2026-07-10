import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAcademicItemsByModule } from '@/features/academic-items/useAcademicItemsByModule'
import type { AcademicItem } from '@/features/academic-items/types'
import { useModulesByPlan } from '@/features/modules/useModulesByPlan'
import { useSubject } from '@/features/subjects/useSubject'

// Rotating palette (one color per index), just to visually tell modules
// apart, as in the mockup — no semantic meaning of its own.
const COLORS = [
  'bg-blue-600',
  'bg-violet-600',
  'bg-teal-600',
  'bg-orange-600',
  'bg-lime-600',
  'bg-rose-600',
]

const formatLongDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  })

const dayNumber = (iso: string) => new Date(`${iso}T00:00:00`).getDate()
const weekdayShort = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' })

// No dedicated category in the backend for AI-generated items
// (item_category_id usually comes back null): we use is_graded as the
// available signal to tell an evaluation apart from a regular activity.
const itemLabel = (isGraded: boolean) => (isGraded ? 'Evaluation' : 'Activity')

/** Every calendar day between start and end (inclusive), as ISO date strings. */
function daysInRange(start: string, end: string): string[] {
  const days: string[] = []
  let cursor = new Date(`${start}T00:00:00`)
  const last = new Date(`${end}T00:00:00`)

  while (cursor.getTime() <= last.getTime()) {
    days.push(cursor.toISOString().slice(0, 10))
    cursor = new Date(cursor.getTime() + 24 * 60 * 60 * 1000)
  }

  return days
}

/** An item "happens" on a day if it falls within its [startsAt, endsAt] range. */
function isActiveOnDay(item: AcademicItem, day: string): boolean {
  if (!item.startsAt) return false
  const end = item.endsAt ?? item.startsAt
  return day >= item.startsAt && day <= end
}

function ItemPost({ item }: { item: AcademicItem }) {
  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
            item.isGraded ? 'bg-rose-100 text-rose-700' : 'bg-indigo-100 text-indigo-700'
          }`}
        >
          {itemLabel(item.isGraded)}
        </span>
        <h3 className="text-sm font-semibold text-neutral-800">{item.title}</h3>
      </div>

      {item.description && <p className="mt-2 text-sm text-neutral-500">{item.description}</p>}

      {item.content && (
        <div className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-neutral-50 p-3 text-sm leading-relaxed text-neutral-700">
          {item.content}
        </div>
      )}
    </article>
  )
}

export function PlanDetailPage() {
  const { id, planId } = useParams<{ id: string; planId: string }>()
  const subjectId = id ?? ''

  const { subject } = useSubject(subjectId)
  const { modules, loading: loadingModules } = useModulesByPlan(planId ?? '')
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null)

  const selectedIndex = modules.findIndex((m) => m.id === selectedModuleId)
  const selectedModule = selectedIndex >= 0 ? modules[selectedIndex] : (modules[0] ?? null)
  const selectedColor = COLORS[Math.max(selectedIndex, 0) % COLORS.length]

  const { items, loading: loadingItems } = useAcademicItemsByModule(selectedModule?.id ?? '')

  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  const days = selectedModule ? daysInRange(selectedModule.startAt, selectedModule.endsAt) : []
  const firstDayWithItems = days.find((day) => items.some((item) => isActiveOnDay(item, day)))
  const activeDay = days.includes(selectedDay ?? '') ? selectedDay : (firstDayWithItems ?? days[0] ?? null)
  const itemsForDay = activeDay ? items.filter((item) => isActiveOnDay(item, activeDay)) : []
  const undatedItems = items.filter((item) => !item.startsAt)

  // Switching modules resets the day selection back to the default.
  useEffect(() => {
    setSelectedDay(null)
  }, [selectedModule?.id])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to={`/subjects/${subjectId}`}
          className="text-xs text-neutral-500 hover:text-indigo-600 hover:underline"
        >
          ← {subject?.name ?? 'Subject'}
        </Link>
        <h1 className="mt-1 text-lg font-bold text-indigo-500">{subject?.name}</h1>
      </div>

      {/* Module selector */}
      {loadingModules ? (
        <div className="flex gap-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-9 w-32 rounded-full" />
          ))}
        </div>
      ) : modules.length === 0 ? (
        <p className="text-sm text-neutral-500">No modules in this plan yet.</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {modules.map((module, i) => {
            const active = module.id === (selectedModule?.id ?? '')
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => setSelectedModuleId(module.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  active
                    ? 'border-indigo-400 bg-white font-semibold text-indigo-600'
                    : 'border-transparent bg-white/60 text-neutral-500 hover:bg-white'
                }`}
              >
                <span
                  aria-hidden
                  className={`size-2.5 shrink-0 rounded-full ${COLORS[i % COLORS.length]}`}
                />
                {module.title}
              </button>
            )
          })}
        </div>
      )}

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        {loadingModules ? (
          <Skeleton className="h-40 rounded-2xl" />
        ) : !selectedModule ? (
          <p className="text-sm text-neutral-500">
            The AI is still generating this plan's modules. Try again shortly.
          </p>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <span aria-hidden className={`size-3 shrink-0 rounded-full ${selectedColor}`} />
              <h2 className="font-semibold text-neutral-800">{selectedModule.title}</h2>
            </div>

            {selectedModule.description && (
              <p className="mt-2 text-sm text-neutral-500">{selectedModule.description}</p>
            )}

            {/* Timeline: one tick per day in the module's date range */}
            <div className="mt-4 flex gap-1.5 overflow-x-auto pb-2">
              {days.map((day) => {
                const active = day === activeDay
                const hasItems = items.some((item) => isActiveOnDay(item, day))
                const hasGradedItem = items.some(
                  (item) => item.isGraded && isActiveOnDay(item, day),
                )
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`flex shrink-0 flex-col items-center gap-1 rounded-xl px-2.5 py-2 text-xs transition ${
                      active
                        ? 'bg-indigo-500 text-white'
                        : 'text-neutral-500 hover:bg-neutral-100'
                    }`}
                  >
                    <span className={active ? 'text-white/80' : 'text-neutral-400'}>
                      {weekdayShort(day)}
                    </span>
                    <span className="font-semibold">{dayNumber(day)}</span>
                    <span
                      aria-hidden
                      className={`size-1.5 rounded-full ${
                        !hasItems
                          ? 'bg-transparent'
                          : hasGradedItem
                            ? 'bg-rose-500'
                            : active
                              ? 'bg-white'
                              : 'bg-indigo-500'
                      }`}
                    />
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {loadingItems ? (
                <Skeleton className="h-24 rounded-2xl" />
              ) : !activeDay ? (
                <p className="text-sm text-neutral-400">No material generated yet for this module.</p>
              ) : (
                <>
                  <p className="text-xs font-medium text-neutral-400">{formatLongDate(activeDay)}</p>

                  {itemsForDay.length === 0 ? (
                    <p className="text-sm text-neutral-400">
                      No activities scheduled for this day.
                    </p>
                  ) : (
                    itemsForDay.map((item) => <ItemPost key={item.id} item={item} />)
                  )}
                </>
              )}

              {!loadingItems && undatedItems.length > 0 && (
                <div className="mt-2 flex flex-col gap-3">
                  <p className="text-xs font-medium text-neutral-400">
                    Other materials (no date scheduled yet)
                  </p>
                  {undatedItems.map((item) => (
                    <ItemPost key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
