import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { Violation } from '@/lib/validation'

/** Reads a violation as a sentence. `t` is passed so this stays a pure function. */
export function violationText(
  t: (key: string, params?: Record<string, unknown>) => string,
  violation: Violation,
): string {
  const params = { ...violation.params }
  // `params.field` is a key, not a label: resolved before interpolation so a
  // Portuguese sentence does not end up carrying an English field name.
  if (typeof params.field === 'string') params.field = t(params.field)
  return t(violation.key, params)
}

/**
 * Turning a rule's violation into words.
 *
 * One place, used by `useForm` and by the handful of forms that keep their own
 * field state. Rules answer with a key and its parameters and know nothing
 * about language; this is the seam where that becomes a sentence, and having
 * two of these seams is how the same message ends up phrased two ways.
 */
export function useViolationText() {
  const { t } = useTranslation()
  return useCallback((violation: Violation) => violationText(t, violation), [t])
}
