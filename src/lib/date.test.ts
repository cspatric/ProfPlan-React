import { describe, expect, it } from 'vitest'
import { formatDay, fromIso, toIso } from './date'

/**
 * The off-by-one this module exists to prevent: `new Date('2026-03-01')` is
 * UTC midnight, which is the last day of February for anybody west of
 * Greenwich, so a date picker selects the day before the one clicked.
 */
describe('ISO dates at local noon', () => {
  it('round-trips a date without moving it', () => {
    expect(toIso(fromIso('2026-03-01')!)).toBe('2026-03-01')
  })

  it('keeps the day whatever the timezone does', () => {
    const parsed = fromIso('2026-03-01')!

    expect(parsed.getFullYear()).toBe(2026)
    expect(parsed.getMonth()).toBe(2)
    expect(parsed.getDate()).toBe(1)
    // Noon, because it is the only hour no shift in the world crosses.
    expect(parsed.getHours()).toBe(12)
  })

  it('survives the day daylight saving starts', () => {
    // Brazil has moved its clocks on this kind of date, and the US still does.
    for (const iso of ['2026-03-08', '2026-11-01', '2026-02-15', '2026-10-18']) {
      expect(toIso(fromIso(iso)!)).toBe(iso)
    }
  })

  it('survives a leap day', () => {
    expect(toIso(fromIso('2028-02-29')!)).toBe('2028-02-29')
  })

  it('refuses what is not a date rather than inventing one', () => {
    for (const bad of ['', 'tomorrow', '2026-3-1', '01/03/2026', '2026-03-01T00:00']) {
      expect(fromIso(bad)).toBeNull()
    }
  })

  it('formats nothing for an unparseable date, rather than "Invalid Date"', () => {
    expect(formatDay('not-a-date')).toBe('')
  })

  it('spells the day out for a person', () => {
    expect(formatDay('2026-03-01')).toBe('Mar 01, 2026')
  })
})
