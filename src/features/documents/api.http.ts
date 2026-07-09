import { http, httpUpload } from '@/lib/http'
import type { Document, DocumentsApi, IngestionStatus } from './types'

/**
 * Adaptador real. Endpoints (prefixados por VITE_API_URL, ex. /api/v1):
 *   POST /documents                    -> DocumentResponse (202, multipart: subject_id, title, file)
 *   GET  /documents?subject_id={id}    -> DocumentResponse[]
 * A sessao (cookie HttpOnly) e enviada automaticamente.
 */

type DocumentResponse = {
  uuid: string
  subject_id: string
  title: string
  ingestion_status: IngestionStatus
}

function paraDocument(d: DocumentResponse): Document {
  return { id: d.uuid, subjectId: d.subject_id, title: d.title, status: d.ingestion_status }
}

export const httpDocumentsApi: DocumentsApi = {
  async listBySubject(subjectId) {
    const dados = await http<DocumentResponse[]>(`/documents?subject_id=${subjectId}`)
    return dados.map(paraDocument)
  },

  async upload({ subjectId, title, file }) {
    const form = new FormData()
    form.set('subject_id', subjectId)
    form.set('title', title)
    form.set('file', file)

    return paraDocument(await httpUpload<DocumentResponse>('/documents', form))
  },
}
