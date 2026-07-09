import type { ReactNode } from 'react'
import { AuthProvider } from '@/features/auth/AuthProvider'

/**
 * Single composition point for the application's global contexts.
 * New providers (theme, i18n, query client) go here, in this order.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}
