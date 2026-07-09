import type { AcademicItem, AcademicItemsApi } from './types'

/** Static data for developing without a backend. Enabled by VITE_AUTH_MOCK=true. */

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const SEED: AcademicItem[] = [
  {
    id: 'ai1',
    moduleId: 'm1',
    title: 'Theory Summary',
    description: null,
    appliesAt: '2026-02-10',
    isGraded: false,
  },
  {
    id: 'ai2',
    moduleId: 'm1',
    title: 'Exam 1',
    description: null,
    appliesAt: '2026-02-24',
    isGraded: true,
  },
]

export const mockAcademicItemsApi: AcademicItemsApi = {
  async listByModule(moduleId) {
    await delay()
    return SEED.filter((a) => a.moduleId === moduleId)
  },
}
