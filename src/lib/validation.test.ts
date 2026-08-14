import { describe, expect, it } from 'vitest'
import {
  LIMITS,
  all,
  email,
  integerInRange,
  isoDate,
  maxLength,
  minLength,
  required,
  validatePeriod,
} from './validation'

describe('required', () => {
  it('rejects a field of spaces, not just an empty one', () => {
    // Trimming matters: the backend trims too, so a field of spaces is empty
    // there and would come back as a 422 the person never saw coming.
    expect(required('The name')('   ')).toBe('The name is required')
  })

  it('accepts anything with a character in it', () => {
    expect(required()('a')).toBeNull()
  })
})

describe('maxLength', () => {
  it('measures the trimmed value', () => {
    expect(maxLength(3)('abc   ')).toBeNull()
  })

  it('quotes the limit, so the message says what to do', () => {
    expect(maxLength(3, 'The title')('abcd')).toBe(
      'The title must be at most 3 characters',
    )
  })
})

describe('minLength', () => {
  it('does not trim: spaces are part of a password', () => {
    expect(minLength(8)('       a')).toBeNull()
  })
})

describe('email', () => {
  it('accepts an ordinary address', () => {
    expect(email('teacher@school.edu')).toBeNull()
  })

  it.each(['no-at-sign', 'two@@at.com', 'no@domain', 'spaced out@mail.com'])(
    'rejects %s',
    (value) => {
      expect(email(value)).toBe('Enter a valid email address')
    },
  )
})

describe('integerInRange', () => {
  const duration = integerInRange(5, 600, 'The class duration')

  it('leaves emptiness to `required`', () => {
    // Two rules reporting the same problem produce two messages for one field.
    expect(duration('')).toBeNull()
  })

  it('rejects what is not a whole number', () => {
    expect(duration('50.5')).toBe('The class duration must be a whole number')
    expect(duration('abc')).toBe('The class duration must be a whole number')
  })

  it('reports which end of the range was missed', () => {
    expect(duration('4')).toBe('The class duration must be at least 5')
    expect(duration('601')).toBe('The class duration must be at most 600')
  })

  it('accepts both ends', () => {
    expect(duration('5')).toBeNull()
    expect(duration('600')).toBeNull()
  })
})

describe('isoDate', () => {
  it('accepts a plain day and rejects a datetime', () => {
    expect(isoDate('2026-08-14')).toBeNull()
    // The backend sends datetimes and the app compares plain days; a datetime
    // reaching a date field is the bug that made every item unscheduled.
    expect(isoDate('2026-08-14T00:00:00')).toBe('Enter a valid date')
  })
})

describe('all', () => {
  it('stops at the first complaint', () => {
    const rule = all(required('The email'), email)

    expect(rule('')).toBe('The email is required')
    expect(rule('nope')).toBe('Enter a valid email address')
  })
})

describe('validatePeriod', () => {
  it('says nothing until both dates exist', () => {
    expect(validatePeriod('', '2026-08-08')).toBeNull()
    expect(validatePeriod('2026-08-01', '')).toBeNull()
  })

  it('accepts a single-day period', () => {
    expect(validatePeriod('2026-08-01', '2026-08-01')).toBeNull()
  })

  it('rejects an end before the start', () => {
    expect(validatePeriod('2026-08-08', '2026-08-01')).toBe(
      'The end date must not be before the start date',
    )
  })

  it('rejects a period longer than the backend allows', () => {
    expect(validatePeriod('2026-01-01', '2030-01-01')).toBe(
      `The period must not be longer than ${LIMITS.planDays.max} days`,
    )
  })

  // The day count is not exported, so it is pinned where it decides something:
  // at the boundary, one day either side. An off-by-one, or a daylight-saving
  // shift rounding a 23 hour day to zero, shows up here.
  it('accepts exactly the limit and rejects one day more', () => {
    const day = (offset: number) =>
      new Date(new Date('2026-01-01T12:00:00').getTime() + offset * 86_400_000)
        .toISOString()
        .slice(0, 10)

    expect(validatePeriod('2026-01-01', day(LIMITS.planDays.max))).toBeNull()
    expect(validatePeriod('2026-01-01', day(LIMITS.planDays.max + 1))).toBe(
      `The period must not be longer than ${LIMITS.planDays.max} days`,
    )
  })
})
