/** Mirrors the backend's IngestionStatus (app/modules/documents/domain/entities.py). */
export type IngestionStatus = 'pending' | 'processing' | 'indexed' | 'failed'

export type Document = {
  id: string
  subjectId: string
  title: string
  status: IngestionStatus
}

export type DocumentUploadPayload = {
  subjectId: string
  title: string
  file: File
}

/**
 * Extensions accepted by the backend (app/modules/documents/domain/upload_validation.py).
 * Validating on the client avoids a network round trip just to find out
 * about an invalid type.
 */
export const ACCEPTED_EXTENSIONS = ['.pdf', '.docx', '.pptx', '.xlsx', '.txt', '.md', '.markdown']
export const MAX_SIZE_MB = 100

/** Contract that any documents adapter must fulfill. */
export type DocumentsApi = {
  listBySubject: (subjectId: string) => Promise<Document[]>
  upload: (payload: DocumentUploadPayload) => Promise<Document>
}
