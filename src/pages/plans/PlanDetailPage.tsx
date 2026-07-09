import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAcademicItemsByModule } from '@/features/academic-items/useAcademicItemsByModule'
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

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { day: '2-digit', month: 'long' })

// No dedicated category in the backend for AI-generated items
// (item_category_id usually comes back null): we use is_graded as the
// available signal to tell an evaluation apart from a regular activity.
const itemLabel = (isGraded: boolean) => (isGraded ? 'Evaluation' : 'Activity')

const NO_DATE = '__no-date__'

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

  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  // Distinct dates (plus a "no date" bucket) found among this module's
  // items, in chronological order.
  const dates = Array.from(new Set(items.map((item) => item.appliesAt ?? NO_DATE))).sort((a, b) =>
    a === NO_DATE ? 1 : b === NO_DATE ? -1 : a.localeCompare(b),
  )
  const activeDate = dates.includes(selectedDate ?? '') ? selectedDate : (dates[0] ?? null)
  const itemsForDate = items.filter((item) => (item.appliesAt ?? NO_DATE) === activeDate)

  // Switching modules resets the date selection back to the first date.
  useEffect(() => {
    setSelectedDate(null)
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
            <Skeleton key={i} className="h-9 w-32" />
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
                    ? 'border-indigo-400 bg-white font-semibold text-indigo-600 shadow-sm'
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

      <section className="rounded-lg bg-white p-5 shadow-sm">
        {loadingModules ? (
          <Skeleton className="h-40" />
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

            {/* Date strip: horizontally scrollable */}
            {!loadingItems && dates.length > 0 && (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                {dates.map((date) => {
                  const active = date === activeDate
                  return (
                    <button
                      key={date}
                      type="button"
                      onClick={() => setSelectedDate(date)}
                      className={`shrink-0 rounded-md border px-3 py-2 text-sm transition ${
                        active
                          ? 'border-indigo-400 bg-indigo-50 font-semibold text-indigo-600'
                          : 'border-neutral-200 text-neutral-500 hover:bg-neutral-50'
                      }`}
                    >
                      {date === NO_DATE ? 'No date' : formatDate(date)}
                    </button>
                  )
                })}
              </div>
            )}

            <div className="mt-4 rounded-md bg-neutral-50 p-4">
              {loadingItems ? (
                <Skeleton className="h-24" />
              ) : items.length === 0 ? (
                <p className="text-sm text-neutral-400">
                  No material generated yet for this module.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {itemsForDate.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 rounded-md bg-white px-3 py-2 shadow-sm"
                    >
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                          item.isGraded
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-indigo-100 text-indigo-700'
                        }`}
                      >
                        {itemLabel(item.isGraded)}
                      </span>
                      <span className="text-sm text-neutral-700">{item.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}
