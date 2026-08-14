/**
 * ISO dates, handled at local noon.
 *
 * Parsing "2026-03-01" with `new Date(iso)` gives UTC midnight, which is the
 * previous day for anyone west of Greenwich: the classic off-by-one that makes
 * a date picker select the day before the one that was clicked. Noon is far
 * enough from both midnights that no timezone or daylight-saving shift crosses
 * it, so the day that goes in is the day that comes out.
 */

/** Parses YYYY-MM-DD into a local Date, or null when it is not one. */
export function fromIso(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d, 12)
}

/** Formats a Date as YYYY-MM-DD in local time, never in UTC. */
export function toIso(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** The day, spelled out, for showing a chosen date back to the person. */
export function formatDay(iso: string): string {
  const date = fromIso(iso)
  if (!date) return ''
  return date.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
