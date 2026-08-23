import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'profplan.theme'

/**
 * Reads the stored choice, or falls back to what the system asked for.
 *
 * Exported and called before React mounts (see main.tsx) as well as from the
 * hook. Both need the same answer, and deciding it twice in two places is how
 * the two disagree.
 */
export function preferredTheme(): Theme {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Private mode, or site data blocked. Not a reason to fail to render.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/** Puts the theme on the root element, which is what the CSS keys off. */
export function applyTheme(theme: Theme): void {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

/**
 * The colour theme, remembered.
 *
 * The stored choice wins over the system preference rather than merely seeding
 * it: someone who asked this app for dark asked *this app*, and having it snap
 * back because their OS says otherwise is the app overruling them.
 *
 * The system preference is still followed while there is no stored choice, and
 * followed live — a laptop that switches at sunset switches this with it, until
 * the moment the person expresses a preference of their own.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(preferredTheme)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (!media) return
    const onChange = (event: MediaQueryListEvent) => {
      // Only while unchosen. Once stored, the person's answer stands.
      if (localStorage.getItem(KEY) === null) setTheme(event.matches ? 'dark' : 'light')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(KEY, next)
      } catch {
        // The theme still applies for this visit; only the memory is lost.
      }
      return next
    })
  }, [])

  return { theme, toggle }
}
