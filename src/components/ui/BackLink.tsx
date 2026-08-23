import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeftIcon } from '@/components/ui/Icon'

/**
 * The way back, one level up.
 *
 * This used to be a literal "←" in twelve-pixel grey text, which had two
 * problems: the target was the width of the words and nothing else, so it was
 * a small thing to hit with a pointer and a smaller one with a thumb; and grey
 * on a tinted canvas at that size reads as a caption rather than as something
 * you can press.
 *
 * So it is a chip now. It carries a real chevron instead of an arrow glyph, it
 * sits on its own surface so the eye finds it as a control, and the padding
 * puts the hit area around forty pixels tall — the size a finger expects.
 */
export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      // The -mt-2 cancels the chip's own top padding. The padding is what makes
      // the target big enough to hit, but it also pushed the words eight pixels
      // further down the page than the bare text link they replaced, which read
      // as the chip sagging into the title under it. This puts the text back
      // where the eye expects it and keeps the larger hit area.
      className="rounded-control bg-surface hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-brand-500 group -mt-2 inline-flex max-w-full items-center gap-2 py-2 pr-4 pl-2 text-sm font-medium text-neutral-600 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {/* The chevron fills in on hover, so the whole chip confirms the pointer
          is on it rather than only the word changing colour. */}
      <span className="bg-brand-50 text-brand-600 group-hover:bg-brand-500 grid size-6 shrink-0 place-items-center rounded-full transition group-hover:text-white">
        <ChevronLeftIcon className="size-3.5" />
      </span>
      <span className="truncate">{children}</span>
    </Link>
  )
}
