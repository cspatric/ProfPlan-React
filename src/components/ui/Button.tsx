import type { ButtonHTMLAttributes } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost' | 'branco'
  loading?: boolean
}

const estilos = {
  primary: 'bg-indigo-500 text-white hover:bg-indigo-600 focus-visible:outline-indigo-500',
  ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 focus-visible:outline-slate-400',
  // Usado sobre o painel colorido da tela de autenticacao.
  branco: 'bg-white text-indigo-600 hover:bg-indigo-50 focus-visible:outline-white',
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
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${estilos[variant]} ${className}`}
    >
      {loading ? 'Aguarde...' : children}
    </button>
  )
}
