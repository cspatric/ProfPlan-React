import { http } from '@/lib/http'
import type { Subject, SubjectsApi } from './types'

/**
 * Adaptador real. Endpoints (prefixados por VITE_API_URL, ex. /api/v1):
 *   GET  /subjects?limit=&offset=  -> SubjectResponse[]
 *   GET  /subjects/{id}            -> SubjectResponse
 *   POST /subjects                 -> SubjectResponse (201)
 * A sessao (cookie HttpOnly) e enviada automaticamente pelo http().
 *
 * O schema tambem aceita icon_id/color_id (UUIDs), mas o backend ainda nao
 * expoe um catalogo para resolve-los ("soft references, no target tables
 * yet" no model) — por isso o front nao os envia.
 */

type SubjectResponse = {
  uuid: string
  name: string
  description: string | null
  knowledge_area: string | null
}

const PAGINACAO = '?limit=50&offset=0'

function paraSubject(s: SubjectResponse): Subject {
  return {
    id: s.uuid,
    name: s.name,
    description: s.description ?? '',
    knowledgeArea: s.knowledge_area,
  }
}

export const httpSubjectsApi: SubjectsApi = {
  async listSubjects() {
    const dados = await http<SubjectResponse[]>(`/subjects${PAGINACAO}`)
    return dados.map(paraSubject)
  },

  async getSubject(id) {
    return paraSubject(await http<SubjectResponse>(`/subjects/${id}`))
  },

  async createSubject(payload) {
    return paraSubject(
      await http<SubjectResponse>('/subjects', { method: 'POST', body: payload }),
    )
  },
}
