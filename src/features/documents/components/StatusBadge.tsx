import type { IngestionStatus } from '../types'

type BadgeStatus = Exclude<IngestionStatus, 'processing'>

const STYLES: Record<BadgeStatus, string> = {
  pending: 'bg-neutral-100 text-neutral-600',
  indexed: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
}

const LABELS: Record<BadgeStatus, string> = {
  pending: 'Queued',
  indexed: 'Indexed',
  failed: 'Failed',
}

/**
 * "processing" gets an indeterminate progress bar instead of a text badge:
 * the backend doesn't expose a completion percentage for ingestion, only
 * the pending/processing/indexed/failed status.
 */
export function StatusBadge({ status }: { status: IngestionStatus }) {
  if (status === 'processing') {
    return (
      <div
        role="progressbar"
        aria-label="Processing"
        className="h-2 w-28 shrink-0 overflow-hidden rounded-full bg-neutral-200"
      >
        <div className="h-full w-1/3 rounded-full bg-indigo-500 animate-[indeterminate-progress_1.2s_ease-in-out_infinite]" />
      </div>
    )
  }

  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {LABELS[status]}
    </span>
  )
}
