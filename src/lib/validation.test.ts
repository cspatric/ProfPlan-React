import { describe, expect, it } from 'vitest'

/**
 * These assert the violation a rule returns — its key and its parameters — and
 * not the sentence a reader sees. That is the point of the refactor: a rule is
 * a check, the wording is a locale file, and a test that asserted the wording
 * would fail on a copy edit that broke nothing.
 *
 * The sentences themselves are covered where they are produced, in
 * `useForm.test.ts`, which initialises i18n with the real `en.json` and so also
 * proves every key below exists.
 */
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
    expect(required('fields.name')('   ')).toEqual({
      key: 'validation.required',
      params: { field: 'fields.name' },
    })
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
    expect(maxLength(3, 'fields.title')('abcd')).toEqual({
      key: 'validation.maxLength',
      params: { field: 'fields.title', max: 3 },
    })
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
      expect(email(value)).toEqual({ key: 'validation.email' })
    },
  )
})

describe('integerInRange', () => {
  const duration = integerInRange(5, 600, 'fields.classDuration')

  it('leaves emptiness to `required`', () => {
    // Two rules reporting the same problem produce two messages for one field.
    expect(duration('')).toBeNull()
  })

  it('rejects what is not a whole number', () => {
    const wholeNumber = {
      key: 'validation.wholeNumber',
      params: { field: 'fields.classDuration' },
    }
    expect(duration('50.5')).toEqual(wholeNumber)
    expect(duration('abc')).toEqual(wholeNumber)
  })

  it('reports which end of the range was missed', () => {
    expect(duration('4')).toEqual({
      key: 'validation.atLeast',
      params: { field: 'fields.classDuration', min: 5 },
    })
    expect(duration('601')).toEqual({
      key: 'validation.atMost',
      params: { field: 'fields.classDuration', max: 600 },
    })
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
    expect(isoDate('2026-08-14T00:00:00')).toEqual({ key: 'validation.date' })
  })
})

describe('all', () => {
  it('stops at the first complaint', () => {
    const rule = all(required('fields.email'), email)

    expect(rule('')).toEqual({
      key: 'validation.required',
      params: { field: 'fields.email' },
    })
    expect(rule('nope')).toEqual({ key: 'validation.email' })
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
    expect(validatePeriod('2026-08-08', '2026-08-01')).toEqual({
      key: 'validation.endBeforeStart',
    })
  })

  it('rejects a period longer than the backend allows', () => {
    expect(validatePeriod('2026-01-01', '2030-01-01')).toEqual({
      key: 'validation.periodTooLong',
      params: { max: LIMITS.planDays.max },
    })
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
    expect(validatePeriod('2026-01-01', day(LIMITS.planDays.max + 1))).toEqual({
      key: 'validation.periodTooLong',
      params: { max: LIMITS.planDays.max },
    })
  })
})
