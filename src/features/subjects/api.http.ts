import { http } from '@/lib/http'
import type { Subject, SubjectsApi, TeachingPlan } from './types'

/**
 * Adaptador real. Endpoints (prefixados por VITE_API_URL, ex. /api/v1):
 *   GET /subjects?limit=&offset=  -> SubjectResponse[]
 *   GET /plans?limit=&offset=     -> PlanResponse[]
 * A sessao (cookie HttpOnly) e enviada automaticamente pelo http().
 */

type SubjectResponse = {
  uuid: string
  name: string
  description: string | null
  knowledge_area: string | null
}

type PlanResponse = {
  uuid: string
  class_per_week: number
}

const PAGINACAO = '?limit=50&offset=0'

export const httpSubjectsApi: SubjectsApi = {
  async listSubjects() {
    const dados = await http<SubjectResponse[]>(`/subjects${PAGINACAO}`)
    return dados.map(
      (s): Subject => ({
        id: s.uuid,
        name: s.name,
        description: s.description ?? s.knowledge_area ?? '',
      }),
    )
  },

  async listTeachingPlans() {
    const dados = await http<PlanResponse[]>(`/plans${PAGINACAO}`)
    return dados.map(
      (p): TeachingPlan => ({
        id: p.uuid,
        title: 'Plano de Ensino',
        scheduleLabel: `${p.class_per_week} aula(s) por semana`,
      }),
    )
  },
}
