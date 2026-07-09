import type { Plan } from '@/features/plans/types'

export function TeachingPlanCard({ plan }: { plan: Plan }) {
  return (
    <article className="flex w-64 shrink-0 items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
      {/* Colored bar on the left side */}
      <span aria-hidden className="h-16 w-1.5 shrink-0 rounded-full bg-indigo-500" />

      {/* Placeholder for the plan thumbnail */}
      <div aria-hidden className="size-12 shrink-0 rounded bg-neutral-200" />

      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-indigo-500">Teaching Plan</h3>
        <p className="mt-0.5 text-xs text-neutral-500">{plan.classPerWeek}x this week</p>
      </div>
    </article>
  )
}
