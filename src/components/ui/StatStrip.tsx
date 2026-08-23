import type { ReactNode } from 'react'

/**
 * The overview strip that opens a screen: a small purple label and a row of
 * figures under it.
 *
 * Four across on a wide screen, two on a tablet, one on a phone. The count is
 * fixed at four because a fifth would wrap to a second row and the strip would
 * stop reading as a strip.
 */
export function StatStrip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label}>
      <h2 className="text-brand-600 text-sm font-bold tracking-tight">{label}</h2>
      <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </section>
  )
}
