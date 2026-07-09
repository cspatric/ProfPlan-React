import { http } from '@/lib/http'
import type { Plan, PlansApi } from './types'

/**
 * Adaptador real. Endpoint (prefixado por VITE_API_URL, ex. /api/v1):
 *   GET /plans?limit=&offset=  -> PlanResponse[]
 */

type PlanResponse = {
  uuid: string
  subject_id: string
  starts_at: string
  ends_at: string
  class_duration: number
  class_per_week: number
}

export const httpPlansApi: PlansApi = {
  async list() {
    const dados = await http<PlanResponse[]>('/plans?limit=50&offset=0')
    return dados.map(
      (p): Plan => ({
        id: p.uuid,
        subjectId: p.subject_id,
        startsAt: p.starts_at,
        endsAt: p.ends_at,
        classDurationMinutes: p.class_duration,
        classPerWeek: p.class_per_week,
      }),
    )
  },
}
