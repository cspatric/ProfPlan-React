import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'white'
  loading?: boolean
}

const styles = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-600 focus-visible:outline-brand-500',
  ghost:
    'bg-neutral-100 text-neutral-700 hover:bg-neutral-200 focus-visible:outline-neutral-400',
  // Used over the colored panel on the auth screens.
  white: 'bg-white text-brand-600 hover:bg-brand-50 focus-visible:outline-white',
} as const

export function Button({
  variant = 'primary',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`rounded-control inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
    >
      {loading ? 'Please wait...' : children}
    </button>
  )
}
