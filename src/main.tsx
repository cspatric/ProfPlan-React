import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from '@/providers/AppProviders'
import '@/i18n'
import { applyTheme, preferredTheme } from '@/lib/useTheme'
import { router } from '@/routes'
import './index.css'

// Before the first paint, not in an effect. An effect runs after React has
// already painted, so a dark-mode visitor got one frame of the light theme on
// every hard load — a white flash on a page they asked to be dark.
applyTheme(preferredTheme())

// The providers must wrap RouterProvider: the route guards consume the
// authentication context.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
)
