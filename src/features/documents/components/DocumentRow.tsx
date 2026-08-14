import { StatusBadge } from './StatusBadge'
import type { Sample } from '../ingestion-estimate'
import type { Document } from '../types'

/**
 * What a document looks like in a list.
 *
 * The file name is shown under the title when the two differ, because the
 * title defaults to the file name and a file named with a hash leaves nothing
 * to recognise the document by. A failed ingestion says why here: the list is
 * the only place the failure is ever seen, and "Failed" alone gives nobody
 * anything to do about it.
 */
export function DocumentRow({
  document,
  samples,
  actions,
}: {
  document: Document
  samples?: Sample[]
  /** The delete button, or nothing where deletion is not offered. */
  actions?: React.ReactNode
}) {
  const showFilename = document.filename && document.filename !== document.title

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm text-neutral-800" title={document.title}>
            {document.title}
          </span>
          {showFilename && (
            <span className="block truncate text-xs text-neutral-400" title={document.filename ?? undefined}>
              {document.filename}
            </span>
          )}
        </span>

        <StatusBadge document={document} samples={samples} />
        {actions}
      </div>

      {document.status === 'failed' && document.error && (
        <p className="rounded-control bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
          {document.error}
        </p>
      )}
    </div>
  )
}
