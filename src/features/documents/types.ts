/** Espelha IngestionStatus do backend (app/modules/documents/domain/entities.py). */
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
 * Extensoes aceitas pelo backend (app/modules/documents/domain/upload_validation.py).
 * Validar no client evita uma viagem de rede so para descobrir um tipo invalido.
 */
export const EXTENSOES_ACEITAS = ['.pdf', '.docx', '.pptx', '.xlsx', '.txt', '.md', '.markdown']
export const TAMANHO_MAXIMO_MB = 100

/** Contrato que qualquer adaptador de documents precisa cumprir. */
export type DocumentsApi = {
  listBySubject: (subjectId: string) => Promise<Document[]>
  upload: (payload: DocumentUploadPayload) => Promise<Document>
}
