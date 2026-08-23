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
    generationStatus: 'completed',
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
    generationStatus: 'completed',
  },
]

export const mockAcademicItemsApi: AcademicItemsApi = {
  async listByModule(moduleId) {
    await delay()
    return SEED.filter((a) => a.moduleId === moduleId)
  },

  async getById(itemId) {
    await delay()
    const item = SEED.find((a) => a.id === itemId)
    if (!item) throw new Error('Academic item not found')
    return item
  },

  // The seed was written by hand rather than generated from documents, so the
  // honest answer here is none, which is also the case the panel has to draw.
  async sources() {
    await delay(150)
    return []
  },

  // Same reasoning: a hand-written seed asked for no figures. Kept explicit
  // rather than left off the mock, so the mocked app exercises the empty case
  // the real one hits most of the time.
  async figures() {
    await delay(150)
    return []
  },
}
