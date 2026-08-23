import type { Usage } from './types'

export type MeterState = {
  /** 0-100, clamped. Null when there is no cap to be a fraction of. */
  percent: number | null
  /** How close to the cap, for choosing the fill colour and the wording. */
  level: 'uncapped' | 'fine' | 'close' | 'exhausted'
}

/**
 * Where an account sits against its monthly AI budget.
 *
 * Pure, and separate from the component, because the interesting part is the
 * edge cases rather than the drawing: no cap configured, a cap of zero, and a
 * month that ran past the cap before the check at the door caught it.
 */
export function meterState(usage: Usage): MeterState {
  // No cap on this deployment. Not the same as "nothing left": there is no
  // fraction to draw, so the meter shows the spend and no bar.
  if (usage.remainingUsd === null || usage.budgetUsd <= 0) {
    return { percent: null, level: 'uncapped' }
  }

  const raw = (usage.spentUsd / usage.budgetUsd) * 100
  const percent = Math.min(100, Math.max(0, raw))

  // Exhausted is decided by what the backend says is left, not by the
  // percentage: remaining is the number the budget check at the door actually
  // uses, and rounding a percentage could show 99% next to a refusal.
  if (usage.remainingUsd <= 0) return { percent: 100, level: 'exhausted' }
  return { percent, level: percent >= 75 ? 'close' : 'fine' }
}

/** Dollars, as an amount a person reads rather than a float. */
export function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}
