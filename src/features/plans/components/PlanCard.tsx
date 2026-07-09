import type { Plan } from '../types'

// Rotating palette (one color per index) just to visually tell cards apart
// in the grid, as in the mockup — no semantic meaning of its own.
const COLORS = [
  'bg-blue-600',
  'bg-violet-600',
  'bg-teal-600',
  'bg-orange-600',
  'bg-lime-600',
  'bg-rose-600',
]

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })

export function PlanCard({ plan, index }: { plan: Plan; index: number }) {
  const color = COLORS[index % COLORS.length]

  return (
    <article className={`rounded-lg p-4 text-white shadow-sm ${color}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">
          {formatDate(plan.startsAt)} – {formatDate(plan.endsAt)}
        </h3>
        <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium">
          {plan.classPerWeek}x/week
        </span>
      </div>
      <p className="mt-1 text-xs text-white/80">{plan.classDurationMinutes} min per class</p>
    </article>
  )
}
