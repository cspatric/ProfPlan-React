import { http } from '@/lib/http'
import type { Subject, SubjectsApi } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET  /subjects?limit=&offset=  -> SubjectResponse[]
 *   GET  /subjects/{id}            -> SubjectResponse
 *   POST /subjects                 -> SubjectResponse (201)
 * The session (HttpOnly cookie) is sent automatically by http().
 *
 * The schema also accepts icon_id/color_id (UUIDs), but the backend doesn't
 * expose a catalog to resolve them yet ("soft references, no target tables
 * yet" in the model) — so the frontend doesn't send them.
 */

type SubjectResponse = {
  uuid: string
  name: string
  description: string | null
  knowledge_area: string | null
}

const PAGINATION = '?limit=50&offset=0'

function toSubject(s: SubjectResponse): Subject {
  return {
    id: s.uuid,
    name: s.name,
    description: s.description ?? '',
    knowledgeArea: s.knowledge_area,
  }
}

export const httpSubjectsApi: SubjectsApi = {
  async listSubjects() {
    const data = await http<SubjectResponse[]>(`/subjects${PAGINATION}`)
    return data.map(toSubject)
  },

  async getSubject(id) {
    return toSubject(await http<SubjectResponse>(`/subjects/${id}`))
  },

  async createSubject(payload) {
    return toSubject(
      await http<SubjectResponse>('/subjects', { method: 'POST', body: payload }),
    )
  },
}
