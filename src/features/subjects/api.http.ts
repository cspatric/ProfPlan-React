import { http } from '@/lib/http'
import type { Subject, SubjectsApi } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET  /subjects?limit=&offset=  -> SubjectResponse[]
 *   GET  /subjects/{id}            -> SubjectResponse
 *   POST /subjects                 -> SubjectResponse (201)
 *   DELETE /subjects/{id}          -> 204
 * The session (HttpOnly cookie) is sent automatically by http().
 *
 * icon_id/color_id point at the seeded catalogues, which the backend does
 * expose (GET /icons, GET /colors); see features/catalogs.
 */

type SubjectResponse = {
  uuid: string
  name: string
  description: string | null
  knowledge_area: string | null
  icon_id: string | null
  color_id: string | null
}

const PAGINATION = '?limit=50&offset=0'

function toSubject(s: SubjectResponse): Subject {
  return {
    id: s.uuid,
    name: s.name,
    description: s.description ?? '',
    knowledgeArea: s.knowledge_area,
    iconId: s.icon_id,
    colorId: s.color_id,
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

  async removeSubject(id) {
    await http<void>(`/subjects/${id}`, { method: 'DELETE' })
  },
}
