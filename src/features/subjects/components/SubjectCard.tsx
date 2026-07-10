import type { Subject } from '../types'

export function SubjectCard({ subject }: { subject: Subject }) {
  return (
    <article className="flex h-full flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-indigo-300">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-semibold text-indigo-600"
        >
          {subject.name.charAt(0).toUpperCase()}
        </span>

        <div className="min-w-0 pt-1">
          <h3 className="truncate font-semibold text-neutral-800">{subject.name}</h3>
          {subject.knowledgeArea && (
            <p className="text-xs text-neutral-400">{subject.knowledgeArea}</p>
          )}
        </div>
      </div>

      {subject.description && (
        <p className="line-clamp-2 text-sm text-neutral-500">{subject.description}</p>
      )}
    </article>
  )
}
