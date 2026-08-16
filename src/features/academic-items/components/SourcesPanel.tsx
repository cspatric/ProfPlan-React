import { useState } from 'react'
import { FileTextIcon } from '@/components/ui/Icon'
import type { ItemSource } from '../types'

/**
 * Where this activity came from.
 *
 * The panel exists because of a real failure: the AI wrote several paragraphs
 * about software architecture for a plan whose only document was a machine
 * learning book, and nothing on the screen could say whether that came from
 * the book or from the model itself. Both look equally confident on the page.
 *
 * So the empty state matters as much as the full one. "Written without any
 * source document" is not an error message, it is the answer, and it is the
 * one a reader most needs before trusting a paragraph.
 */
export function SourcesPanel({
  sources,
  loaded,
}: {
  sources: ItemSource[]
  loaded: boolean
}) {
  if (!loaded) return null

  return (
    <section className="rounded-card bg-surface flex flex-col gap-3 p-5">
      <h2 className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
        Written from
      </h2>

      {sources.length === 0 ? (
        <p className="text-sm text-neutral-500">
          No source document. The AI wrote this from its own knowledge, so check it
          against your material before handing it out. Selecting documents when creating
          the plan is what grounds the activities in them.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {sources.map((source) => (
            <Source key={source.rank} source={source} />
          ))}
        </ol>
      )}
    </section>
  )
}

function Source({ source }: { source: ItemSource }) {
  const [open, setOpen] = useState(false)

  return (
    <li className="border-b border-neutral-100 pb-3 last:border-0 last:pb-0">
      <div className="flex items-start gap-2.5">
        <span className="bg-brand-50 text-brand-600 mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg text-[11px] font-bold">
          {source.rank}
        </span>

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-medium text-neutral-800">
            <FileTextIcon className="size-3.5 shrink-0 text-neutral-400" />
            <span className="truncate">
              {source.documentTitle ?? 'Document no longer available'}
            </span>
          </p>

          {source.section && (
            <p className="mt-0.5 text-xs text-neutral-500">{source.section}</p>
          )}

          <p
            className={`mt-1.5 text-xs leading-relaxed text-neutral-600 ${
              open ? '' : 'line-clamp-3'
            }`}
          >
            {source.excerpt}
          </p>

          <div className="mt-1.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen((current) => !current)}
              className="hover:text-brand-600 text-xs text-neutral-500 hover:underline"
            >
              {open ? 'Show less' : 'Show the passage'}
            </button>
            {source.similarity !== null && <Match value={source.similarity} />}
          </div>
        </div>
      </div>
    </li>
  )
}

/**
 * How close this passage is to what the activity asked for.
 *
 * Shown as a word rather than a number: 0.62 means nothing to a teacher, and
 * the useful distinction is only ever "this really is about that" against
 * "this was the nearest thing in your documents". A weak match presented
 * without the caveat is a citation flattering itself.
 */
function Match({ value }: { value: number }) {
  const [label, tone] =
    value >= 0.7
      ? ['Close match', 'bg-emerald-50 text-emerald-700']
      : value >= 0.5
        ? ['Related', 'bg-amber-50 text-amber-700']
        : ['Loosely related', 'bg-neutral-100 text-neutral-500']

  return (
    <span
      title={`Similarity ${value.toFixed(2)}`}
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${tone}`}
    >
      {label}
    </span>
  )
}
