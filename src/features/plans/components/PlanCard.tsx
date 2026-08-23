import { PLAN_LEVELS } from '../types'
import type { Plan } from '../types'

/**
 * The card fills, so the colour has to carry white text: every entry here is
 * at least 4.5:1 against white, which is why the greens and the lime are the
 * deep versions rather than the bright ones a picker would offer. A mid lime
 * measures about 2:1 with white on it — it looks right in a mockup and is
 * unreadable on a screen.
 *
 * Six of them, rotated by position, so a grid of plans tells itself apart at a
 * glance. They carry no meaning: nothing about a plan decides its colour, and
 * the order is stable only for a stable list, so nobody should learn "the red
 * one" as a name.
 */
const FILLS = [
  '#7C12EA', // violet, the brand
  '#5B2DDB', // indigo violet
  '#087A69', // teal
  '#C50220', // red
  '#4D7800', // deep lime
  '#BE037D', // magenta
]

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })

/**
 * A plan has no name and no number of its own, so this is the tail of its id.
 * It exists to be read out loud: "the plan ending 4F2A" is something a teacher
 * can say to whoever is helping them, and the date range is not, because a
 * subject often has two plans over the same term.
 */
const shortCode = (id: string) => id.replace(/-/g, '').slice(-4).toUpperCase()

export function PlanCard({ plan, index }: { plan: Plan; index: number }) {
  const fill = FILLS[index % FILLS.length]
  const level = PLAN_LEVELS.find((entry) => entry.value === plan.level)

  return (
    <article
      className="rounded-card relative flex min-h-24 flex-col justify-between p-5 text-white"
      style={{ backgroundColor: fill }}
    >
      {/* The code sits top-right, in the corner the delete button also uses on
          hover — hence the pr-20 on the heading rather than a flex row: the two
          must not fight for the same space. */}
      <span className="absolute top-4 right-14 text-[0.6875rem] font-medium text-white/70">
        code: {shortCode(plan.id)}
      </span>

      <h3 className="pr-20 text-base font-bold tracking-tight">
        {formatDate(plan.startsAt)} – {formatDate(plan.endsAt)}
      </h3>

      <p className="mt-1 truncate text-xs text-white/85">
        {/* Level first when the teacher chose one: it says what the plan is,
            where the cadence only says how often it meets. */}
        {level ? `${level.label} · ` : ''}
        {plan.classPerWeek}x/week, {plan.classDurationMinutes} min
      </p>
    </article>
  )
}
