import { describe, expect, it } from 'vitest'
import { formatUsd, meterState } from './meter'

const usage = (spentUsd: number, budgetUsd: number, remainingUsd: number | null) => ({
  spentUsd,
  budgetUsd,
  remainingUsd,
})

describe('the AI budget meter', () => {
  it('reads a normal month as a fraction of the cap', () => {
    expect(meterState(usage(1.25, 5, 3.75))).toEqual({ percent: 25, level: 'fine' })
  })

  it('warns from three quarters on, which is while there is still time to react', () => {
    expect(meterState(usage(3.75, 5, 1.25)).level).toBe('close')
    expect(meterState(usage(3.7, 5, 1.3)).level).toBe('fine')
  })

  it('trusts remaining, not the percentage, to declare the month spent', () => {
    // The backend floors remaining at zero, and this is the number its own
    // check at the door uses. Showing 99% next to a refusal would be a lie.
    expect(meterState(usage(5, 5, 0))).toEqual({ percent: 100, level: 'exhausted' })
  })

  it('caps the bar when a run went past the budget, which it is allowed to do', () => {
    // The budget is checked once per plan, not per call, so a generation that
    // started finishes and the month can end slightly over.
    expect(meterState(usage(6.4, 5, 0))).toEqual({ percent: 100, level: 'exhausted' })
  })

  it('draws no bar when the deployment has no cap', () => {
    expect(meterState(usage(2.1, 0, null))).toEqual({ percent: null, level: 'uncapped' })
    // A budget of zero is the backend's own "no cap" signal, and it would also
    // be a division by zero.
    expect(meterState(usage(2.1, 0, 0))).toEqual({ percent: null, level: 'uncapped' })
  })

  it('starts at nothing rather than at something', () => {
    expect(meterState(usage(0, 5, 5))).toEqual({ percent: 0, level: 'fine' })
  })

  it('writes amounts as money, at two decimals', () => {
    expect(formatUsd(0)).toBe('$0.00')
    expect(formatUsd(1.4)).toBe('$1.40')
    expect(formatUsd(3.579)).toBe('$3.58')
  })
})
