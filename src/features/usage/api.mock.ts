import type { UsageApi } from './types'

/** Static data for developing without a backend. Enabled by VITE_AUTH_MOCK=true. */

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

export const mockUsageApi: UsageApi = {
  async getMine() {
    await delay()
    // Deliberately part-way through the month's budget: a meter at 0% and a
    // meter at 100% both look like they are broken, so the mock sits where the
    // real thing usually does. The default cap on the backend is 5 USD.
    return { spentUsd: 1.42, budgetUsd: 5, remainingUsd: 3.58 }
  },
}
