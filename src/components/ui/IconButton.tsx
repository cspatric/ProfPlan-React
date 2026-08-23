import type { ButtonHTMLAttributes, ReactNode } from 'react'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Required: an icon-only control with no accessible name is a mystery. */
  label: string
  children: ReactNode
}

/**
 * A round, icon-only control.
 *
 * Extracted because there were four of it — the bell, the theme switch, the
 * language menu, the calendar's arrows — each carrying the same eleven utility
 * classes written out by hand. That is not a style preference: the fifth copy is
 * the one that gets the focus ring wrong, and nobody notices until somebody
 * navigates with a keyboard.
 *
 * `label` is not optional. It becomes both the accessible name and the tooltip,
 * so an icon whose meaning is obvious to whoever picked it is still named for
 * everyone else.
 */
export function IconButton({ label, children, className = '', ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`focus-visible:outline-brand-500 relative grid size-8 shrink-0 place-items-center rounded-full text-neutral-500 transition hover:bg-surface hover:text-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
