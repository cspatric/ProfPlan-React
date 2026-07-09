import { http, httpUpload } from '@/lib/http'
import type { Document, DocumentsApi, IngestionStatus } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   POST /documents                    -> DocumentResponse (202, multipart: subject_id, title, file)
 *   GET  /documents?subject_id={id}    -> DocumentResponse[]
 * The session (HttpOnly cookie) is sent automatically.
 */

type DocumentResponse = {
  uuid: string
  subject_id: string
  title: string
  ingestion_status: IngestionStatus
}

function toDocument(d: DocumentResponse): Document {
  return { id: d.uuid, subjectId: d.subject_id, title: d.title, status: d.ingestion_status }
}

export const httpDocumentsApi: DocumentsApi = {
  async listBySubject(subjectId) {
    const data = await http<DocumentResponse[]>(`/documents?subject_id=${subjectId}`)
    return data.map(toDocument)
  },

  async upload({ subjectId, title, file }) {
    const form = new FormData()
    form.set('subject_id', subjectId)
    form.set('title', title)
    form.set('file', file)

    return toDocument(await httpUpload<DocumentResponse>('/documents', form))
  },
}
