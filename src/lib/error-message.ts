import i18next from 'i18next'
import { HttpError } from './http'

/**
 * Converts any thrown value into a message displayable to the user.
 *
 * The backend answers in English, always, and sends a stable `code` alongside
 * it. The code is what gets translated here — a sentence cannot be, and a
 * backend that returned localised sentences would be a backend whose responses
 * no client could branch on.
 *
 * Three fallbacks, in this order, because each one covers a case that really
 * happens: a code this build has no translation for yet (show the backend's
 * English), something thrown that is not an HttpError (show its message), and
 * anything else at all (a sentence of our own, never "[object Object]").
 */
function translate(key: string): string | null {
  // `errorMessage` is called from event handlers and catch blocks, not from
  // components, so it reads the i18next instance rather than a hook. Before
  // init — which is only ever a unit test — there is nothing to read.
  if (!i18next.isInitialized || !i18next.exists(key)) return null
  return i18next.t(key)
}

export function errorMessage(error: unknown): string {
  if (error instanceof HttpError) {
    const translated = error.code ? translate(`errors.${error.code}`) : null
    if (translated) return translated
  }
  if (error instanceof Error && error.message) return error.message
  return (
    translate('errors.fallback') ?? 'Could not complete the operation. Please try again.'
  )
}
