import { useTranslation } from 'react-i18next'
import { formatRemaining, progressRatio, remainingSeconds } from '../ingestion-estimate'
import type { Sample } from '../ingestion-estimate'
import type { Document, IngestionStatus } from '../types'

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
 * Where a document is in the ingestion.
 *
 * While it is being indexed this is a real progress bar with a real estimate,
 * not the indeterminate one it used to be. Indexing a long document is minutes
 * of embedding, and "processing" with a bar sliding back and forth says
 * nothing about whether that means ten seconds or twenty minutes.
 *
 * It falls back to the sliding bar for the moments when there is genuinely
 * nothing to measure: the text has not been chunked yet, or the first chunk
 * has not landed.
 */
export function StatusBadge({
  document,
  samples = [],
}: {
  document: Document
  /** Recent readings of this document's progress, for the estimate. */
  samples?: Sample[]
}) {
  const { t } = useTranslation()
  if (document.status !== 'processing') {
    return (
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[document.status]}`}>
        {LABELS[document.status]}
      </span>
    )
  }

  const ratio = progressRatio(document)
  const remaining = remainingSeconds(document, samples)

  if (ratio === null) {
    return (
      <div
        role="progressbar"
        aria-label={t('documents.readingDocument')}
        className="flex shrink-0 flex-col items-end gap-1"
      >
        <div className="h-1.5 w-28 overflow-hidden rounded-full bg-neutral-200">
          <div className="bg-brand-500 h-full w-1/3 rounded-full animate-[indeterminate-progress_1.2s_ease-in-out_infinite]" />
        </div>
        <span className="text-[0.65rem] text-neutral-400">reading it</span>
      </div>
    )
  }

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={document.chunksTotal ?? 0}
      aria-valuenow={document.chunksDone ?? 0}
      aria-label={t('documents.indexing')}
      className="flex shrink-0 flex-col items-end gap-1"
    >
      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-neutral-200">
        <div
          className="bg-brand-500 h-full rounded-full transition-[width] duration-500"
          style={{ width: `${Math.round(ratio * 100)}%` }}
        />
      </div>
      <span className="text-[0.65rem] text-neutral-500">
        {document.chunksDone} / {document.chunksTotal}
        {remaining !== null && remaining > 0 && ` · ${formatRemaining(remaining)} left`}
      </span>
    </div>
  )
}
