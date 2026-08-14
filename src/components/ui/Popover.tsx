import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type PopoverProps = {
  open: boolean
  onClose: () => void
  /** The trigger and the panel must share a positioned wrapper. */
  align?: 'left' | 'right'
  labelledBy?: string
  /** Overrides the default menu width, e.g. for the calendar. */
  className?: string
  children: ReactNode
}

/**
 * A panel anchored to the control that opened it.
 *
 * Closes on Escape and on a click outside, which is the pair people expect
 * and the pair that is easy to forget. It floats over the page, so it carries
 * a hairline ring: with no shadows anywhere, nothing else would tell it apart
 * from the content behind it. Rendered inline rather than in a
 * portal: nothing here needs to escape a clipping ancestor.
 */
export function Popover({
  open,
  onClose,
  align = 'right',
  labelledBy,
  className = 'w-72',
  children,
}: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const onPointer = (event: PointerEvent) => {
      const panel = ref.current
      if (!panel) return
      // The trigger lives in the same wrapper, so a click on it is "inside":
      // its own handler toggles, and this must not fight it.
      if (!panel.parentElement?.contains(event.target as Node)) onClose()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={ref}
      role="dialog"
      aria-labelledby={labelledBy}
      className={`rounded-card bg-surface absolute top-[calc(100%+0.6rem)] z-50 overflow-hidden ring-1 ring-neutral-200 ${
        align === 'right' ? 'right-0' : 'left-0'
      } ${className}`}
    >
      {children}
    </div>
  )
}
