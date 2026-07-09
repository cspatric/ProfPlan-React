import type { Plan, PlansApi } from './types'

/**
 * Dados para desenvolver sem backend. Ativado por VITE_AUTH_MOCK=true.
 * Planos criados pelo usuario sao persistidos no localStorage, para que a
 * navegacao de volta a materia (apos "Criar Plano") encontre os dados.
 */

const CHAVE = 'mock:plans'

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

function lerPlans(): Plan[] {
  try {
    const bruto = localStorage.getItem(CHAVE)
    return bruto ? (JSON.parse(bruto) as Plan[]) : SEED
  } catch {
    return SEED
  }
}

function gravarPlans(plans: Plan[]) {
  localStorage.setItem(CHAVE, JSON.stringify(plans))
}

export const mockPlansApi: PlansApi = {
  async list() {
    await atraso()
    return lerPlans()
  },

  async create(payload) {
    await atraso()
    const plano: Plan = {
      id: crypto.randomUUID(),
      subjectId: payload.subject_id,
      startsAt: payload.starts_at,
      endsAt: payload.ends_at,
      classDurationMinutes: payload.class_duration,
      classPerWeek: payload.class_per_week,
    }
    gravarPlans([...lerPlans(), plano])
    return plano
  },
}
