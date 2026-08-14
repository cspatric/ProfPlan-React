import { iconUrl } from '@/features/catalogs/types'
import type { SubjectColor, SubjectIcon } from '@/features/catalogs/types'
import type { Subject } from '../types'

type SubjectCardProps = {
  subject: Subject
  /** The catalogues, so the card can resolve the subject's ids. */
  icons?: SubjectIcon[]
  colors?: SubjectColor[]
}

export function SubjectCard({ subject, icons = [], colors = [] }: SubjectCardProps) {
  const icon = icons.find((entry) => entry.id === subject.iconId)
  const color = colors.find((entry) => entry.id === subject.colorId)

  return (
    <article className="rounded-card bg-surface flex h-full flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:bg-neutral-50">
      <div className="flex items-start gap-3">
        {/*
          The chosen colour, or the brand tint when the subject has none. The
          catalogue colours are pastels, so the glyph and the initial stay
          readable on any of them without a per-colour contrast rule.
        */}
        <span
          aria-hidden
          className="text-brand-600 bg-brand-50 flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-semibold"
          style={color ? { backgroundColor: color.hex, color: '#1f2937' } : undefined}
        >
          {icon ? (
            <img src={iconUrl(icon.filePath)} alt="" className="size-6" />
          ) : (
            subject.name.charAt(0).toUpperCase()
          )}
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
