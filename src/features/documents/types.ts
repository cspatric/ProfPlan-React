/** Mirrors the backend's IngestionStatus (app/modules/documents/domain/entities.py). */
export type IngestionStatus = 'pending' | 'processing' | 'indexed' | 'failed'

export type Document = {
  id: string
  subjectId: string
  title: string
  status: IngestionStatus
  /** The file as it was uploaded. Null for anything uploaded before it was kept. */
  filename: string | null
  /** Why the ingestion failed, when it did. */
  error: string | null
  /**
   * How far the indexing has got. All three are null until the text has been
   * chunked, which is the first moment the size of the job is known.
   */
  chunksTotal: number | null
  chunksDone: number | null
  /** When this ingestion run started, ISO. The estimate is measured from it. */
  startedAt: string | null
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
  /**
   * Every document the account owns, across all subjects. The library needs
   * one request, not one per subject: a teacher with thirty subjects would
   * otherwise open thirty connections to draw a single screen.
   */
  listAll: () => Promise<Document[]>
  upload: (payload: DocumentUploadPayload) => Promise<Document>
  /** Soft-deletes the document; its chunks stop feeding any plan. */
  remove: (id: string) => Promise<void>
}
