import type { Plan } from '../types'

// One hue for the whole app, so the rotation varies depth instead of colour:
// the cards still tell each other apart in a grid without introducing a
// second accent.
const COLORS = [
  'from-brand-600 to-brand-500',
  'from-brand-500 to-brand-400',
  'from-brand-700 to-brand-600',
  'from-brand-400 to-brand-300',
  'from-brand-600 to-brand-400',
  'from-brand-500 to-brand-300',
]

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })

export function PlanCard({ plan, index }: { plan: Plan; index: number }) {
  const color = COLORS[index % COLORS.length]

  return (
    <article
      className={`rounded-card bg-linear-to-br p-5 text-white shadow-card transition hover:-translate-y-0.5 hover:bg-neutral-50 ${color}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-semibold">
          {formatDate(plan.startsAt)} – {formatDate(plan.endsAt)}
        </h3>
        <span className="shrink-0 rounded-full bg-white/25 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
          {plan.classPerWeek}x/week
        </span>
      </div>
      <p className="mt-2 text-xs text-white/85">{plan.classDurationMinutes} min per class</p>
    </article>
  )
}
