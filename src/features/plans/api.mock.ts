import type { Plan, PlansApi } from './types'

/**
 * Data for developing without a backend. Enabled by VITE_AUTH_MOCK=true.
 * Plans created by the user are persisted in localStorage, so navigating
 * back to the subject (after "Create Plan") finds the data.
 */

const STORAGE_KEY = 'mock:plans'

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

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

function readPlans(): Plan[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Plan[]) : SEED
  } catch {
    return SEED
  }
}

function writePlans(plans: Plan[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans))
}

export const mockPlansApi: PlansApi = {
  async list() {
    await delay()
    return readPlans()
  },

  async create(payload) {
    await delay()
    const plan: Plan = {
      id: crypto.randomUUID(),
      subjectId: payload.subject_id,
      startsAt: payload.starts_at,
      endsAt: payload.ends_at,
      classDurationMinutes: payload.class_duration,
      classPerWeek: payload.class_per_week,
    }
    writePlans([...readPlans(), plan])
    return plan
  },
}
