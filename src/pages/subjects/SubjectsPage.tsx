import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { DeleteButton } from '@/components/ui/DeleteButton'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCatalogs } from '@/features/catalogs/useCatalogs'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { useSubjectsPage } from '@/features/subjects/useSubjectsPage'
import type { Subject } from '@/features/subjects/types'

export function SubjectsPage() {
  const { subjects, loading, error, remove } = useSubjectsPage()
  // The cards carry ids, not colours; these resolve them.
  const { icons, colors } = useCatalogs()
  const [pendingDelete, setPendingDelete] = useState<Subject | null>(null)

  if (error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </p>
    )
  }

  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <SectionTitle>My Subjects</SectionTitle>

        <Link
          to="/subjects/new"
          className="rounded-control bg-brand-500 hover:bg-brand-600 focus-visible:outline-brand-500 px-4 py-2 text-sm font-semibold text-white transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Create Subject
        </Link>
      </div>

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="rounded-card h-32" />)
        ) : subjects.length === 0 ? (
          <p className="text-sm text-neutral-500">
            You don't have any subjects yet. Create your first one.
          </p>
        ) : (
          subjects.map((subject) => (
            // The delete button sits over the card rather than inside it: the
            // whole card is a link, and a button inside a link is a click the
            // browser resolves as it pleases.
            <div key={subject.id} className="group relative">
              <Link
                to={`/subjects/${subject.id}`}
                className="block transition hover:-translate-y-0.5"
              >
                <SubjectCard subject={subject} icons={icons} colors={colors} />
              </Link>

              <DeleteButton
                label={`Delete ${subject.name}`}
                onClick={() => setPendingDelete(subject)}
                className="absolute top-3 right-3 opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
              />
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        title={`Delete ${pendingDelete?.name ?? 'subject'}?`}
        confirmLabel="Delete subject"
        onCancel={() => setPendingDelete(null)}
        onConfirm={async () => {
          if (!pendingDelete) return
          await remove(pendingDelete.id)
          setPendingDelete(null)
        }}
      >
        <p>
          Its study plans go with it, and so do the activities in them and the material
          uploaded to it.
        </p>
        <p className="mt-2">This cannot be undone from here.</p>
      </ConfirmDialog>
    </section>
  )
}
