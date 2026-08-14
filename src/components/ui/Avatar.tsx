type AvatarProps = {
  name: string
  src?: string | null
  size?: 'sm' | 'md'
  className?: string
}

const SIZES = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
} as const

/** First letters of the first and last words: "Ana Maria Silva" -> "AS". */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

/**
 * The user's photo, or their initials when there is none. Not a generic
 * silhouette: initials tell two accounts apart at a glance, a placeholder
 * head does not.
 */
export function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  const base = `${SIZES[size]} shrink-0 rounded-full object-cover`

  if (src) {
    return <img src={src} alt="" aria-hidden className={`${base} ${className}`} />
  }

  return (
    <span
      aria-hidden
      className={`${base} grid place-items-center bg-linear-to-br from-brand-500 to-brand-400 font-semibold text-white ${className}`}
    >
      {initials(name)}
    </span>
  )
}
