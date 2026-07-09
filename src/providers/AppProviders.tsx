import type { ReactNode } from 'react'
import { AuthProvider } from '@/features/auth/AuthProvider'

/**
 * Ponto unico de composicao dos contextos globais da aplicacao.
 * Novos providers (tema, i18n, query client) entram aqui, nesta ordem.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}
