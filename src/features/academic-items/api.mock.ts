import type { AcademicItem, AcademicItemsApi } from './types'

/** Static data for developing without a backend. Enabled by VITE_AUTH_MOCK=true. */

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const SEED: AcademicItem[] = [
  {
    id: 'ai1',
    moduleId: 'm1',
    title: 'Theory Summary',
    description: null,
    startsAt: '2026-02-10',
    endsAt: '2026-02-10',
    isGraded: false,
    content: 'Covers the core definitions and worked examples for this module.',
  },
  {
    id: 'ai2',
    moduleId: 'm1',
    title: 'Exam 1',
    description: null,
    startsAt: '2026-02-24',
    endsAt: '2026-02-24',
    isGraded: true,
    content: '10 questions covering everything seen in this module.',
  },
]

export const mockAcademicItemsApi: AcademicItemsApi = {
  async listByModule(moduleId) {
    await delay()
    return SEED.filter((a) => a.moduleId === moduleId)
  },
}
