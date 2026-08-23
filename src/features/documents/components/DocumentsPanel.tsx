import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { Skeleton } from '@/components/ui/Skeleton'
import { ChevronDownIcon } from '@/components/ui/Icon'
import { DocumentRow } from './DocumentRow'
import { DocumentUploadForm } from './DocumentUploadForm'
import { useIngestionSamples } from '../useIngestionSamples'
import type { Document } from '../types'

type DocumentsPanelProps = {
  documents: Document[]
  loading: boolean
  uploading: boolean
  onUpload: (payload: { title: string; file: File }) => Promise<unknown>
  onRemove: (id: string) => Promise<void>
}

/**
 * The subject's reference material, as a side rail.
 *
 * Uploading is a tab that opens rather than a form parked on screen: it is
 * done once in a while, while the list of what is already attached is what
 * gets read every visit, so the list keeps the space and the form asks for it.
 * The tab closes itself after a successful upload, which puts the new document
 * at the top of the list right where the eye already is.
 */
export function DocumentsPanel({
  documents,
  loading,
  uploading,
  onUpload,
  onRemove,
}: DocumentsPanelProps) {
  const { t } = useTranslation()
  const [pendingDelete, setPendingDelete] = useState<Document | null>(null)
  const [open, setOpen] = useState(false)
  const formId = useId()

  // Readings collected over time; the estimate is measured from them.
  const samples = useIngestionSamples(documents)

  async function handleUpload(payload: { title: string; file: File }) {
    await onUpload(payload)
    setOpen(false)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-card bg-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={formId}
          className="focus-visible:outline-brand-500 flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-neutral-800">{t('documents.addMaterial')}</span>
            <span className="text-xs text-neutral-500">
              {t('documents.addMaterialHint')}
            </span>
          </span>
          <ChevronDownIcon
            className={`size-4 shrink-0 text-neutral-400 transition ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {open && (
          <div id={formId} className="px-5 pb-5">
            <DocumentUploadForm uploading={uploading} onUpload={handleUpload} />
          </div>
        )}
      </div>

      <section className="rounded-card bg-surface flex flex-col gap-3 px-5 py-4">
        {/* neutral-500, not 400. A section label is text somebody reads, and
            the 400 step measures 2.58:1 on a white panel — it is the ramp's
            decorative end, for a placeholder or a hairline. */}
        <h3 className="text-xs font-semibold tracking-wide text-neutral-500 uppercase">
          Attached files{documents.length > 0 && ` (${documents.length})`}
        </h3>

        {loading ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: 2 }, (_, i) => (
              <Skeleton key={i} className="rounded-control h-11" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <p className="py-2 text-sm text-neutral-500">
            {t('documents.panelEmpty')}
          </p>
        ) : (
          <ul className="flex max-h-96 flex-col gap-2 overflow-y-auto">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="rounded-control bg-surface-muted px-3.5 py-2.5"
              >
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
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Remove ${pendingDelete?.title ?? 'this file'}?`}
        confirmLabel="Remove file"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return
          await onRemove(pendingDelete.id)
          setPendingDelete(null)
        }}
      >
        <p>{t('documents.removeHintPanel')}</p>
      </ConfirmDialog>
    </div>
  )
}
