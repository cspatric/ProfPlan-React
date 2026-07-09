import { http } from '@/lib/http'
import type { Plan, PlanCreatePayload, PlansApi } from './types'

/**
 * Adaptador real. Endpoints (prefixados por VITE_API_URL, ex. /api/v1):
 *   GET  /plans?limit=&offset=  -> PlanResponse[]
 *   POST /plans                 -> PlanResponse (201, ja dispara o planejador de IA)
 */

type PlanResponse = {
  uuid: string
  subject_id: string
  starts_at: string
  ends_at: string
  class_duration: number
  class_per_week: number
}

function paraPlan(p: PlanResponse): Plan {
  return {
    id: p.uuid,
    subjectId: p.subject_id,
    startsAt: p.starts_at,
    endsAt: p.ends_at,
    classDurationMinutes: p.class_duration,
    classPerWeek: p.class_per_week,
  }
}

export const httpPlansApi: PlansApi = {
  async list() {
    const dados = await http<PlanResponse[]>('/plans?limit=50&offset=0')
    return dados.map(paraPlan)
  },

  async create(payload: PlanCreatePayload) {
    return paraPlan(await http<PlanResponse>('/plans', { method: 'POST', body: payload }))
  },
}
