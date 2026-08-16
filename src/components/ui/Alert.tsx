import type { ReactNode } from 'react'

type AlertProps = {
  children: ReactNode
  /** `error` interrupts, `warning` cautions, `info` explains. */
  tone?: 'error' | 'warning' | 'info'
  className?: string
}

const tones = {
  error: 'bg-red-50 text-red-700',
  warning: 'bg-amber-50 text-amber-800',
  info: 'bg-brand-50 text-brand-700',
} as const

/**
 * The message that tells somebody what went wrong.
 *
 * It exists because it was written thirteen times, in two different paddings
 * and with a radius that is neither of the two the design has. That is how an
 * interface stops looking like one interface: not by one bad decision, but by
 * the same decision made again slightly differently.
 *
 * `role="alert"` is here rather than at the call sites, so a screen reader
 * announces it wherever it appears and nobody has to remember.
 */
export function Alert({ children, tone = 'error', className = '' }: AlertProps) {
  return (
    <p
      role="alert"
      className={`rounded-control px-3.5 py-2.5 text-sm ${tones[tone]} ${className}`}
    >
      {children}
    </p>
  )
}
