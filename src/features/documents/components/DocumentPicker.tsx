import { useId, useState } from 'react'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { Skeleton } from '@/components/ui/Skeleton'
import { ChevronDownIcon } from '@/components/ui/Icon'
import { DocumentRow } from './DocumentRow'
import { DocumentUploadForm } from './DocumentUploadForm'
import { useIngestionSamples } from '../useIngestionSamples'
import type { Document } from '../types'

type DocumentPickerProps = {
  documents: Document[]
  loading: boolean
  uploading: boolean
  /** Ids of the documents the plan will be generated from. */
  selected: string[]
  onChange: (ids: string[]) => void
  onUpload: (payload: { title: string; file: File }) => Promise<Document>
  onRemove: (id: string) => Promise<void>
}

/**
 * Picks which reference material the AI reads when generating the plan.
 *
 * Choosing nothing is a real choice, not an empty state: the backend then
 * searches everything the teacher owns. Choosing some narrows the search to
 * exactly those, which is the point of picking at all.
 *
 * A document that is still being ingested can be selected, and the plan will
 * remember it, but it has no chunks yet and so cannot feed *this* generation.
 * That is said out loud below the list rather than hidden, because the
 * alternative is a plan that quietly ignored the file that was just uploaded.
 */
export function DocumentPicker({
  documents,
  loading,
  uploading,
  selected,
  onChange,
  onUpload,
  onRemove,
}: DocumentPickerProps) {
  const [uploadOpen, setUploadOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<Document | null>(null)
  const formId = useId()

  // Readings collected over time; the estimate is measured from them.
  const samples = useIngestionSamples(documents)

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])

  // A failed ingestion produced nothing to search, and never will.
  const usable = documents.filter((doc) => doc.status !== 'failed')
  const allSelected = usable.length > 0 && usable.every((doc) => selected.includes(doc.id))

  const pendingSelected = documents.filter(
    (doc) => selected.includes(doc.id) && doc.status !== 'indexed',
  )

  async function handleUpload(payload: { title: string; file: File }) {
    const created = await onUpload(payload)
    // Selecting it is the whole reason it was uploaded here.
    onChange([...selected, created.id])
    setUploadOpen(false)
    return created
  }

  return (
    <div className="flex flex-col gap-3">
      {loading ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="rounded-control h-12" />
          ))}
        </div>
      ) : documents.length === 0 ? (
        <p className="text-sm text-neutral-500">
          No material attached to this subject yet. The plan is written from the subject
          and from what you wrote above; upload a file below to have the AI read it too.
        </p>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-neutral-500">
              {selected.length === 0
                ? 'Nothing picked: the AI may use any of your material.'
                : `${selected.length} of ${documents.length} picked.`}
            </p>

            <button
              type="button"
              onClick={() => onChange(allSelected ? [] : usable.map((doc) => doc.id))}
              className="text-brand-600 text-xs font-medium hover:underline"
            >
              {allSelected ? 'Clear all' : 'Select all'}
            </button>
          </div>

          <ul className="flex max-h-64 flex-col gap-1.5 overflow-y-auto">
            {documents.map((doc) => {
              const failed = doc.status === 'failed'
              return (
                <li key={doc.id}>
                  <label
                    className={`rounded-control flex items-center gap-3 px-3.5 py-2.5 transition ${
                      failed
                        ? 'cursor-not-allowed opacity-60'
                        : selected.includes(doc.id)
                          ? 'bg-brand-50 cursor-pointer'
                          : 'bg-surface-muted hover:bg-brand-50/50 cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      disabled={failed}
                      checked={selected.includes(doc.id)}
                      onChange={() => toggle(doc.id)}
                      className="accent-brand-500 size-4 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <DocumentRow
                        document={doc}
                        samples={samples.get(doc.id)}
                        actions={
                          <DeleteButton
                            label={`Remove ${doc.title}`}
                            onClick={() => setPendingDelete(doc)}
                          />
                        }
                      />
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>

          {pendingSelected.length > 0 && (
            <Alert tone="warning" className="!text-xs">
              {pendingSelected.length === 1
                ? 'One picked file is still being indexed'
                : `${pendingSelected.length} picked files are still being indexed`}
              . They stay linked to the plan, but this generation cannot read them yet.
              The status above updates on its own.
            </Alert>
          )}
        </>
      )}

      <div className="rounded-control bg-surface-muted overflow-hidden">
        <button
          type="button"
          onClick={() => setUploadOpen((v) => !v)}
          aria-expanded={uploadOpen}
          aria-controls={formId}
          className="focus-visible:outline-brand-500 flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <span className="text-sm font-medium text-neutral-700">Upload a new file</span>
          <ChevronDownIcon
            className={`size-4 shrink-0 text-neutral-400 transition ${uploadOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {uploadOpen && (
          <div id={formId} className="px-3.5 pt-1 pb-3.5">
            {/* The same endpoint and the same ingestion queue as the subject
                page: it is attached to the subject, then indexed by a worker. */}
            <DocumentUploadForm uploading={uploading} onUpload={handleUpload} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Remove ${pendingDelete?.title ?? 'this file'}?`}
        confirmLabel="Remove file"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return
          await onRemove(pendingDelete.id)
          // It cannot stay picked for a plan that can no longer read it.
          onChange(selected.filter((id) => id !== pendingDelete.id))
          setPendingDelete(null)
        }}
      >
        <p>
          The AI stops reading it, here and everywhere else in this subject.
        </p>
      </ConfirmDialog>
    </div>
  )
}
