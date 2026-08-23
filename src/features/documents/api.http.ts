import { http, httpUpload } from '@/lib/http'
import type { Document, DocumentsApi, IngestionStatus } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   POST /documents                    -> DocumentResponse (202, multipart: subject_id, title, file)
 *   GET  /documents?subject_id={id}    -> DocumentResponse[]
 *   GET  /documents                    -> DocumentResponse[] (every subject)
 *   DELETE /documents/{id}             -> 204
 * The session (HttpOnly cookie) is sent automatically.
 */

type DocumentResponse = {
  uuid: string
  subject_id: string
  title: string
  ingestion_status: IngestionStatus
  original_filename: string | null
  ingestion_error: string | null
  ingestion_chunks_total: number | null
  ingestion_chunks_done: number | null
  ingestion_started_at: string | null
}

function toDocument(d: DocumentResponse): Document {
  return {
    id: d.uuid,
    subjectId: d.subject_id,
    title: d.title,
    status: d.ingestion_status,
    filename: d.original_filename,
    error: d.ingestion_error,
    chunksTotal: d.ingestion_chunks_total,
    chunksDone: d.ingestion_chunks_done,
    startedAt: d.ingestion_started_at,
  }
}

export const httpDocumentsApi: DocumentsApi = {
  async listBySubject(subjectId) {
    const data = await http<DocumentResponse[]>(`/documents?subject_id=${subjectId}`)
    return data.map(toDocument)
  },

  async listAll() {
    // No subject_id: the backend falls back to everything the join to
    // `subjects` says this account owns.
    const data = await http<DocumentResponse[]>('/documents?limit=100&offset=0')
    return data.map(toDocument)
  },

  async upload({ subjectId, title, file }) {
    const form = new FormData()
    form.set('subject_id', subjectId)
    form.set('title', title)
    form.set('file', file)

    return toDocument(await httpUpload<DocumentResponse>('/documents', form))
  },

  async remove(id) {
    await http<void>(`/documents/${id}`, { method: 'DELETE' })
  },
}
