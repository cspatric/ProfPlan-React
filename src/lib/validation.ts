/**
 * Field rules, mirroring the backend.
 *
 * The backend is the authority: it re-validates everything and a request that
 * gets past this file still fails there with a 422. What this buys is a useful
 * answer before the round trip, next to the field that is wrong, instead of a
 * single error at the top of the form after a request.
 *
 * The numbers below are copied from the schemas in
 * `app/modules/*​/presentation/schemas.py`. When one moves, move it here too:
 * a frontend stricter than the backend blocks valid input, and one that is
 * laxer just moves the error later.
 */

export const LIMITS = {
  classDuration: { min: 5, max: 600 },
  classesPerWeek: { min: 1, max: 14 },
  planDays: { max: 1095 },
  aiInput: { max: 4000 },
  /** Per kind, matching MAX_ITEMS_OF_A_KIND on the backend. */
  itemsPerKind: { max: 15 },
  subjectName: { max: 255 },
  documentTitle: { max: 255 },
  description: { max: 2000 },
  knowledgeArea: { max: 255 },
  audience: { max: 500 },
  objectives: { max: 2000 },
  priorKnowledge: { max: 2000 },
  resources: { max: 1000 },
  password: { min: 8, max: 128 },
  name: { max: 255 },
} as const

/**
 * What is wrong with a value: a translation key and its parameters, never a
 * sentence.
 *
 * A rule is a check and it has no business knowing which language the person
 * reading it speaks — the same reason the backend answers with an error `code`
 * rather than an English sentence. `useForm` is the single place that turns a
 * violation into words, so adding a language is a locale file and not a pass
 * over every rule here.
 *
 * `params.field` is itself a key (`fields.email`), resolved before it is
 * interpolated, so the field's name arrives already translated inside the
 * sentence rather than as English inside a Portuguese one.
 */
export type Violation = {
  key: string
  params?: Record<string, string | number>
}

/** A rule returns a violation when the value is wrong, or null when it is fine. */
export type Rule = (value: string) => Violation | null

const isBlank = (value: string) => value.trim() === ''

/** Used when a rule is not told which field it guards. */
const GENERIC_FIELD = 'fields.generic'

export function required(field = GENERIC_FIELD): Rule {
  return (value): Violation | null =>
    isBlank(value) ? { key: 'validation.required', params: { field } } : null
}

export function maxLength(max: number, field = GENERIC_FIELD): Rule {
  return (value): Violation | null =>
    value.trim().length > max
      ? { key: 'validation.maxLength', params: { field, max } }
      : null
}

export function minLength(min: number, field = GENERIC_FIELD): Rule {
  return (value): Violation | null =>
    value.length < min ? { key: 'validation.minLength', params: { field, min } } : null
}

/**
 * Deliberately loose. The real check is the backend's EmailStr, and a strict
 * client-side pattern mostly rejects addresses that actually work.
 */
export const email: Rule = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? null : { key: 'validation.email' }

/** Whole number inside a range. Emptiness is `required`'s job, not this one's. */
export function integerInRange(min: number, max: number, field = GENERIC_FIELD): Rule {
  return (value): Violation | null => {
    if (isBlank(value)) return null
    if (!/^-?\d+$/.test(value.trim())) {
      return { key: 'validation.wholeNumber', params: { field } }
    }
    const parsed = Number(value)
    if (parsed < min) return { key: 'validation.atLeast', params: { field, min } }
    if (parsed > max) return { key: 'validation.atMost', params: { field, max } }
    return null
  }
}

export const isoDate: Rule = (value) =>
  isBlank(value) || /^\d{4}-\d{2}-\d{2}$/.test(value) ? null : { key: 'validation.date' }

/** Runs rules in order and stops at the first complaint. */
export function all(...rules: Rule[]): Rule {
  return (value) => {
    for (const rule of rules) {
      const violation = rule(value)
      if (violation) return violation
    }
    return null
  }
}

/** Whole days from one ISO date to another. */
function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T00:00:00`).getTime()
  const end = new Date(`${endIso}T00:00:00`).getTime()
  return Math.round((end - start) / 86_400_000)
}

/**
 * The plan's period: the one rule that needs two fields at once, and therefore
 * cannot live on either of them alone.
 */
export function validatePeriod(startsAt: string, endsAt: string): Violation | null {
  if (isBlank(startsAt) || isBlank(endsAt)) return null
  const span = daysBetween(startsAt, endsAt)
  if (span < 0) return { key: 'validation.endBeforeStart' }
  if (span > LIMITS.planDays.max) {
    return { key: 'validation.periodTooLong', params: { max: LIMITS.planDays.max } }
  }
  return null
}
