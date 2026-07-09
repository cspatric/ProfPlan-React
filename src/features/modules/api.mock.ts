import type { Module, ModulesApi } from './types'

/** Static data for developing without a backend. Enabled by VITE_AUTH_MOCK=true. */

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const SEED: Module[] = [
  {
    id: 'm1',
    planId: 'p1',
    title: 'Fundamentals and Review',
    description: 'Simple coverage of introductory points and topics.',
    startAt: '2026-02-02',
    endsAt: '2026-03-02',
  },
  {
    id: 'm2',
    planId: 'p1',
    title: 'Deep Dive',
    description: 'More complex content and hands-on exercises.',
    startAt: '2026-03-03',
    endsAt: '2026-04-06',
  },
]

export const mockModulesApi: ModulesApi = {
  async listByPlan(planId) {
    await delay()
    return SEED.filter((m) => m.planId === planId)
  },
}
