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
    level: 'intermediate',
    audience: '9th grade',
    objectives: 'Solve quadratic equations and read their graphs',
    priorKnowledge: 'Arithmetic and first-degree equations',
    resources: 'Classroom with a projector',
  },
  {
    id: 'p2',
    subjectId: '1',
    startsAt: '2026-08-03',
    endsAt: '2026-12-11',
    classDurationMinutes: 50,
    classPerWeek: 2,
  level: null,
    audience: null,
    objectives: null,
    priorKnowledge: null,
    resources: null,
  },
  {
    id: 'p3',
    subjectId: '2',
    startsAt: '2026-02-02',
    endsAt: '2026-06-26',
    classDurationMinutes: 45,
    classPerWeek: 4,
  level: null,
    audience: null,
    objectives: null,
    priorKnowledge: null,
    resources: null,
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
      level: payload.level ?? null,
      audience: payload.audience ?? null,
      objectives: payload.objectives ?? null,
      priorKnowledge: payload.prior_knowledge ?? null,
      resources: payload.resources ?? null,
    }
    writePlans([...readPlans(), plan])
    return plan
  },

  async remove(id) {
    await delay()
    writePlans(readPlans().filter((plan) => plan.id !== id))
  },
}
