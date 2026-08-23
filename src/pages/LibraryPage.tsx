import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { iconUrl } from '@/features/catalogs/types'
import { appearanceOf } from '@/features/catalogs/appearance'
import { useCatalogs } from '@/features/catalogs/useCatalogs'
import { StatusBadge } from '@/features/documents/components/StatusBadge'
import { useLibrary } from '@/features/documents/useLibrary'
import type { Folder } from '@/features/documents/useLibrary'
import type { Document } from '@/features/documents/types'

/** Bytes are not returned by the API, so a folder is measured in documents. */
function countLabel(n: number): string {
  return n === 1 ? '1 document' : `${n} documents`
}

/**
 * The library: every uploaded document, filed under the subject it belongs to.
 *
 * Navigated like a file browser rather than shown as one long list. A teacher
 * thinks "the material for Biology", not "document 41 of 300", and the folder
 * is the thing they already have a name for. Opening one replaces the grid,
 * and the breadcrumb is the way back — the same trade a Finder window makes.
 */
export function LibraryPage() {
  const { folders, documents, loading, error, remove } = useLibrary()
  const { icons, colors } = useCatalogs()
  const { t } = useTranslation()
  const [openId, setOpenId] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Document | null>(null)

  const open = folders.find((f) => f.subject.id === openId) ?? null

  if (error) return <Alert>{error}</Alert>

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2">
          {open ? (
            <>
              {/* The breadcrumb, and the only way back up. */}
              <button
                type="button"
                onClick={() => setOpenId(null)}
                className="focus-visible:outline-brand-500 rounded text-sm font-medium text-neutral-500 transition hover:text-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {t('library.title')}
              </button>
              <span aria-hidden className="text-neutral-300">
                /
              </span>
              <SectionTitle>{open.subject.name}</SectionTitle>
            </>
          ) : (
            <SectionTitle>{t('library.title')}</SectionTitle>
          )}
        </div>

        {!loading && (
          <p className="shrink-0 text-sm text-neutral-500">
            {open ? countLabel(open.documents.length) : countLabel(documents.length)}
          </p>
        )}
      </div>

      {loading ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="rounded-card h-28" />
          ))}
        </div>
      ) : open ? (
        <FolderContents folder={open} onDelete={setPendingDelete} />
      ) : folders.length === 0 ? (
        <p className="mt-6 text-sm text-neutral-500">
          {t('library.empty')}
        </p>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {folders.map((folder) => {
            const icon = icons.find((entry) => entry.id === folder.subject.iconId)
            // Three states, not two: a catalogue in flight is not a subject
            // with no colour, and painting the brand tile then repainting is
            // the flash people see on this grid.
            const appearance = appearanceOf(folder.subject.colorId, colors)

            return (
              <button
                key={folder.subject.id}
                type="button"
                onClick={() => setOpenId(folder.subject.id)}
                className="rounded-card bg-surface focus-visible:outline-brand-500 flex items-center gap-3 p-5 text-left transition hover:-translate-y-0.5 hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  aria-hidden
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-semibold ${
                    appearance.state === 'pending'
                      ? 'bg-neutral-200 text-neutral-500'
                      : 'text-brand-600 bg-brand-50'
                  }`}
                  style={
                    appearance.state === 'resolved'
                      ? { backgroundColor: appearance.hex, color: '#1f2937' }
                      : undefined
                  }
                >
                  {icon ? (
                    <img src={iconUrl(icon.filePath)} alt="" className="size-6" />
                  ) : (
                    folder.subject.name.charAt(0).toUpperCase()
                  )}
                </span>

                <span className="min-w-0">
                  <span className="block truncate font-semibold text-neutral-800">
                    {folder.subject.name}
                  </span>
                  <span className="block text-sm text-neutral-500">
                    {/* An empty folder says so. Hiding it would make the library
                        disagree with the subjects screen about what exists. */}
                    {folder.documents.length === 0
                      ? 'Empty'
                      : countLabel(folder.documents.length)}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete ${pendingDelete?.title ?? 'document'}?`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (pendingDelete) await remove(pendingDelete.id)
          setPendingDelete(null)
        }}
      >
        {t('library.removeHint')}
      </ConfirmDialog>
    </section>
  )
}

function FolderContents({
  folder,
  onDelete,
}: {
  folder: Folder
  onDelete: (document: Document) => void
}) {
  const { t } = useTranslation()

  if (folder.documents.length === 0) {
    return (
      <div className="mt-6">
        <p className="text-sm text-neutral-500">
          {t('library.subjectEmpty')}
        </p>
        <Link
          to={`/subjects/${folder.subject.id}`}
          className="text-brand-600 hover:text-brand-700 mt-2 inline-block text-sm font-medium"
        >
          {t('library.openSubject')}
        </Link>
      </div>
    )
  }

  return (
    <ul className="rounded-card bg-surface mt-4 divide-y divide-neutral-100">
      {folder.documents.map((document) => (
        <li key={document.id} className="group flex items-center gap-4 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-neutral-800">{document.title}</p>
            {/* The original filename, when it differs from the title the
                teacher gave it. Repeating it would be noise. */}
            {document.filename && document.filename !== document.title && (
              <p className="truncate text-xs text-neutral-400">{document.filename}</p>
            )}
            {/* A failure is only visible here, so it travels with the row. */}
            {document.error && (
              <p className="mt-1 text-xs text-red-600">{document.error}</p>
            )}
          </div>

          <StatusBadge document={document} />

          <DeleteButton
            label={`Delete ${document.title}`}
            onClick={() => onDelete(document)}
            className="opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
          />
        </li>
      ))}
    </ul>
  )
}
