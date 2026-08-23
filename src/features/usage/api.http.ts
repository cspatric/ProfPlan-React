import { http } from '@/lib/http'
import type { Usage, UsageApi } from './types'

/**
 * Real adapter. Endpoint (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET /usage/me -> UsageResponse
 */

type UsageResponse = {
  spent_usd: number
  budget_usd: number
  remaining_usd: number | null
}

export const httpUsageApi: UsageApi = {
  async getMine() {
    const data = await http<UsageResponse>('/usage/me')
    return {
      spentUsd: data.spent_usd,
      budgetUsd: data.budget_usd,
      remainingUsd: data.remaining_usd,
    } satisfies Usage
  },
}
