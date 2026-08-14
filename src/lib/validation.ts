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
  itemsPerKind: { max: 50 },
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

/** A rule returns a message when the value is wrong, or null when it is fine. */
export type Rule = (value: string) => string | null

const isBlank = (value: string) => value.trim() === ''

export function required(label = 'This field'): Rule {
  return (value) => (isBlank(value) ? `${label} is required` : null)
}

export function maxLength(max: number, label = 'This field'): Rule {
  return (value) =>
    value.trim().length > max ? `${label} must be at most ${max} characters` : null
}

export function minLength(min: number, label = 'This field'): Rule {
  return (value) =>
    value.length < min ? `${label} must be at least ${min} characters` : null
}

/**
 * Deliberately loose. The real check is the backend's EmailStr, and a strict
 * client-side pattern mostly rejects addresses that actually work.
 */
export const email: Rule = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? null : 'Enter a valid email address'

/** Whole number inside a range. Emptiness is `required`'s job, not this one's. */
export function integerInRange(min: number, max: number, label = 'This field'): Rule {
  return (value) => {
    if (isBlank(value)) return null
    if (!/^-?\d+$/.test(value.trim())) return `${label} must be a whole number`
    const parsed = Number(value)
    if (parsed < min) return `${label} must be at least ${min}`
    if (parsed > max) return `${label} must be at most ${max}`
    return null
  }
}

export const isoDate: Rule = (value) =>
  isBlank(value) || /^\d{4}-\d{2}-\d{2}$/.test(value) ? null : 'Enter a valid date'

/** Runs rules in order and stops at the first complaint. */
export function all(...rules: Rule[]): Rule {
  return (value) => {
    for (const rule of rules) {
      const error = rule(value)
      if (error) return error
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
export function validatePeriod(startsAt: string, endsAt: string): string | null {
  if (isBlank(startsAt) || isBlank(endsAt)) return null
  const span = daysBetween(startsAt, endsAt)
  if (span < 0) return 'The end date must not be before the start date'
  if (span > LIMITS.planDays.max) {
    return `The period must not be longer than ${LIMITS.planDays.max} days`
  }
  return null
}
