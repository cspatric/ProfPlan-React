import { Suspense, lazy } from 'react'
import { Skeleton } from '@/components/ui/Skeleton'
import type { ItemFigure } from '@/features/academic-items/types'

/**
 * The markdown renderer, split out of the main bundle.
 *
 * react-markdown, remark, rehype and KaTeX together are most of a megabyte,
 * and exactly one page renders markdown: the activity. Loading them eagerly
 * made the sign-in screen download a maths typesetter, which is a page a
 * person on a school's connection waits on before they can type a password.
 *
 * The fallback is the same skeleton the page shows while the material is
 * loading, so the split is invisible: the block does not appear, change shape
 * and reflow, it simply fills in.
 */
const MarkdownRenderer = lazy(() => import('./MarkdownRenderer'))

export function Markdown({
  children,
  figures = [],
}: {
  children: string
  figures?: ItemFigure[]
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-4" />
          ))}
        </div>
      }
    >
      <MarkdownRenderer figures={figures}>{children}</MarkdownRenderer>
    </Suspense>
  )
}
