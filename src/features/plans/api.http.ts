import { http } from '@/lib/http'
import type { Plan, PlanCreatePayload, PlanLevel, PlansApi } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET  /plans?limit=&offset=  -> PlanResponse[]
 *   POST /plans                 -> PlanResponse (201, already triggers the AI planner)
 *   DELETE /plans/{id}          -> 204
 */

type PlanResponse = {
  uuid: string
  subject_id: string
  starts_at: string
  ends_at: string
  class_duration: number
  class_per_week: number
  level: PlanLevel | null
  audience: string | null
  objectives: string | null
  prior_knowledge: string | null
  resources: string | null
}

function toPlan(p: PlanResponse): Plan {
  return {
    id: p.uuid,
    subjectId: p.subject_id,
    startsAt: p.starts_at,
    endsAt: p.ends_at,
    classDurationMinutes: p.class_duration,
    classPerWeek: p.class_per_week,
    level: p.level,
    audience: p.audience,
    objectives: p.objectives,
    priorKnowledge: p.prior_knowledge,
    resources: p.resources,
  }
}

export const httpPlansApi: PlansApi = {
  async list() {
    const data = await http<PlanResponse[]>('/plans?limit=50&offset=0')
    return data.map(toPlan)
  },

  async create(payload: PlanCreatePayload) {
    return toPlan(await http<PlanResponse>('/plans', { method: 'POST', body: payload }))
  },

  async remove(id: string) {
    await http<void>(`/plans/${id}`, { method: 'DELETE' })
  },
}
