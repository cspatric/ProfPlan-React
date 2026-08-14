import type { SVGProps } from 'react'

/**
 * The handful of glyphs the shell needs, inline.
 *
 * A whole icon package for four shapes would be a dependency to keep current
 * and a bundle to ship, so these are drawn here. They inherit `currentColor`
 * and the surrounding font size, so they line up with text without tuning.
 */

type IconProps = SVGProps<SVGSVGElement>

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const

export function BellIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6" />
      <path d="M13.7 19a2 2 0 0 1-3.4 0" />
    </svg>
  )
}

export function CheckIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  )
}

export function ChevronDownIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function ChevronLeftIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="m15 6-6 6 6 6" />
    </svg>
  )
}

export function ChevronRightIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

export function TrashIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
  )
}

export function DownloadIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
      <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </svg>
  )
}

/** A regular activity in the plan's feed. */
export function FileTextIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  )
}

/** A graded evaluation, which the feed sets apart from an activity. */
export function ClipboardCheckIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="2" width="6" height="4" rx="1" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  )
}

export function CalendarIcon({ className = 'size-[1.15em]', ...props }: IconProps) {
  return (
    <svg {...base} {...props} className={className}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  )
}
