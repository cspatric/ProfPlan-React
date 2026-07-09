import type { Plan, PlansApi } from './types'

/** Dados estaticos para desenvolver sem backend. Ativado por VITE_AUTH_MOCK=true. */

const atraso = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const SEED: Plan[] = [
  {
    id: 'p1',
    subjectId: '1',
    startsAt: '2026-02-02',
    endsAt: '2026-06-26',
    classDurationMinutes: 50,
    classPerWeek: 3,
  },
  {
    id: 'p2',
    subjectId: '1',
    startsAt: '2026-08-03',
    endsAt: '2026-12-11',
    classDurationMinutes: 50,
    classPerWeek: 2,
  },
  {
    id: 'p3',
    subjectId: '2',
    startsAt: '2026-02-02',
    endsAt: '2026-06-26',
    classDurationMinutes: 45,
    classPerWeek: 4,
  },
]

export const mockPlansApi: PlansApi = {
  async list() {
    await atraso()
    return SEED
  },
}
