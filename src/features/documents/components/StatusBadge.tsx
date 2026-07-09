import type { IngestionStatus } from '../types'

const STYLES: Record<IngestionStatus, string> = {
  pending: 'bg-neutral-100 text-neutral-600',
  processing: 'bg-amber-100 text-amber-700',
  indexed: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
}

const LABELS: Record<IngestionStatus, string> = {
  pending: 'Queued',
  processing: 'Processing',
  indexed: 'Indexed',
  failed: 'Failed',
}

export function StatusBadge({ status }: { status: IngestionStatus }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {LABELS[status]}
    </span>
  )
}
