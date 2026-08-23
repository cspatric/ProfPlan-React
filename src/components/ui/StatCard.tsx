import type { ReactNode } from 'react'

type StatCardProps = {
  /** What is being counted. */
  label: string
  value: number | string
  /** What the number qualifies, e.g. "indexed" or "this week". */
  hint?: string
  icon?: ReactNode
}

/**
 * One figure in the overview strip.
 *
 * The bar down the left is the only accent: it gives the row a colour without
 * filling the whole card, which would turn four of them side by side into a
 * wall of purple and leave nothing for the primary action to stand out
 * against. It is a sibling of the content rather than a border, so it keeps
 * the card's radius on the outside and stays square against the text.
 */
export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <article className="rounded-card bg-surface flex items-stretch gap-3 overflow-hidden p-1.5">
      <span aria-hidden className="bg-brand-500 w-1.5 shrink-0 rounded-full" />

      <div className="flex min-w-0 flex-1 items-center gap-3 py-2 pr-3">
        {icon && (
          <span
            aria-hidden
            className="bg-brand-50 text-brand-600 grid size-9 shrink-0 place-items-center rounded-xl"
          >
            {icon}
          </span>
        )}

        <div className="min-w-0">
          <p className="text-brand-600 truncate text-xs font-bold">{label}</p>
          <p className="mt-0.5 truncate text-sm text-neutral-800">
            <span className="font-bold">{value}</span>
            {hint && <span className="ml-1.5 text-neutral-500">{hint}</span>}
          </p>
        </div>
      </div>
    </article>
  )
}
