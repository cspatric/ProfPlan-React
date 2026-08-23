import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { appearanceOf } from '@/features/catalogs/appearance'
import { iconUrl } from '@/features/catalogs/types'
import type { SubjectColor, SubjectIcon } from '@/features/catalogs/types'
import { inkOn, INK } from '@/lib/contrast'
import type { Subject } from '../types'

type SubjectCardProps = {
  subject: Subject
  /** The catalogues, so the card can resolve the subject's ids. */
  icons?: SubjectIcon[]
  colors?: SubjectColor[]
}

/**
 * A subject, as its own colour over a white body.
 *
 * The header is the colour the teacher picked, which is the point: with thirty
 * subjects in a grid, the colour is how they find the one they want, and a
 * card that ignored it would make the picker on the create form decorative.
 *
 * What it cannot do is hardcode the text colour on top. The catalogue is a
 * pastel palette — #FDFD96, #CBFFA9, #A0E7E5 — and white on those measures
 * under 1.6:1, so the name would be a smudge. The ink is chosen per card from
 * the fill's luminance instead (see lib/contrast), which is why a yellow
 * subject gets dark text and the violet fallback gets white.
 *
 * The glyph tile straddles the seam between the two halves. That overlap is
 * what stops the card reading as two stacked rectangles.
 *
 * The header has three states, not two, and collapsing the third into the
 * first is what made every card flash: it painted the violet fallback and then
 * repainted in the subject's real colour a moment later. A subject that HAS a
 * colour whose catalogue has not arrived yet is not a subject with no colour —
 * it is a colour nobody knows yet, and the honest thing to show for it is a
 * placeholder rather than a confident wrong answer. Grey becoming the colour
 * reads as loading finishing; violet becoming the colour reads as a bug.
 */
export function SubjectCard({ subject, icons = [], colors = [] }: SubjectCardProps) {
  const { t } = useTranslation()
  const icon = icons.find((entry) => entry.id === subject.iconId)
  const appearance = appearanceOf(subject.colorId, colors)
  const pending = appearance.state === 'pending'

  // No colour chosen: the brand violet, which is also what the ink helper is
  // told about, so a subject with no colour still gets readable text.
  const fill = appearance.state === 'resolved' ? appearance.hex : null
  const ink = inkOn(fill)

  return (
    <article className="rounded-card bg-surface flex h-full flex-col overflow-hidden">
      <div
        // While the colour is pending, a token rather than an inline value:
        // a hardcoded grey would be a light band on a dark theme, and this
        // placeholder has to be invisible in both.
        className={`relative px-5 pt-5 pb-7 ${
          pending ? 'bg-neutral-200' : fill ? '' : 'bg-brand-500'
        }`}
        style={!pending && fill ? { backgroundColor: fill } : undefined}
      >
        {/* pr-16 keeps the name off the tile, which sits in the corner. */}
        <h3
          className={`truncate pr-16 text-base font-bold tracking-tight ${
            pending ? 'text-neutral-700' : ''
          }`}
          style={pending ? undefined : { color: ink.strong }}
        >
          {subject.name}
        </h3>
        <p
          className={`truncate pr-16 text-xs ${pending ? 'text-neutral-500' : ''}`}
          style={pending ? undefined : { color: ink.muted }}
        >
          {/* The dash is a placeholder for a real absence, so every card keeps
              the same two-line header and the grid does not go ragged. */}
          {subject.knowledgeArea ?? '—'}
        </p>

        {/*
          The tile is white on every card, not the subject's colour: it sits on
          the coloured header now, so tinting it the same colour would hide it.
          White also keeps the glyphs legible — the icon files are loaded as
          <img>, so their `currentColor` resolves to black inside their own
          document and cannot be restyled from here.

          The ring is the header's fill, which is what defines the tile's edge
          across the seam: invisible against the header above, and an outline
          against the white body below.
        */}
        <span
          aria-hidden
          className="absolute -bottom-6 right-5 grid size-12 place-items-center rounded-2xl text-lg font-bold ring-4"
          style={
            {
              // White, spelled out, rather than `bg-surface`. The token follows
              // the theme, and in dark mode it becomes a dark panel — which
              // would put this tile's dark ink on a dark tile, and hide the
              // glyphs entirely. This tile has to stay light in both themes:
              // the icon files are loaded as <img>, so their `currentColor`
              // resolves to black inside their own document and cannot be
              // restyled from here.
              backgroundColor: '#ffffff',
              color: INK,
              '--tw-ring-color': pending
                ? 'var(--color-neutral-200)'
                : (fill ?? 'var(--color-brand-500)'),
            } as CSSProperties
          }
        >
          {icon ? (
            <img src={iconUrl(icon.filePath)} alt="" className="size-6" />
          ) : (
            subject.name.charAt(0).toUpperCase()
          )}
        </span>
      </div>

      {/* pt-9 clears the overlapping tile; pr-16 keeps the text out from under
          it on the first line. min-h holds the shape when there is no
          description, so a subject with one and a subject without still line
          up in the grid. */}
      <div className="flex min-h-20 flex-1 flex-col justify-start px-5 pt-9 pr-16 pb-5">
        {subject.description ? (
          <p className="line-clamp-2 text-sm text-neutral-500">{subject.description}</p>
        ) : (
          <p className="text-sm text-neutral-400">{t('subjects.noDescription')}</p>
        )}
      </div>
    </article>
  )
}
