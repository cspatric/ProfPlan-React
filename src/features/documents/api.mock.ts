import type { Document, DocumentsApi } from './types'

/**
 * Simulates the async ingestion pipeline (pending -> processing -> indexed)
 * to develop the upload screen without a backend/worker.
 */

const STORAGE_KEY = 'mock:documents'
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function readDocuments(): Document[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Document[]) : []
  } catch {
    return []
  }
}

function writeDocuments(documents: Document[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(documents))
}

function updateStatus(id: string, status: Document['status']) {
  writeDocuments(readDocuments().map((d) => (d.id === id ? { ...d, status } : d)))
}

function simulateIngestion(id: string) {
  setTimeout(() => {
    updateStatus(id, 'processing')
    setTimeout(() => updateStatus(id, 'indexed'), 2500)
  }, 1200)
}

export const mockDocumentsApi: DocumentsApi = {
  async listBySubject(subjectId) {
    await delay(200)
    return readDocuments().filter((d) => d.subjectId === subjectId)
  },

  async listAll() {
    await delay(200)
    return readDocuments()
  },

  async upload({ subjectId, title, file }) {
    await delay(500)
    const document: Document = {
      id: crypto.randomUUID(),
      subjectId,
      title: title || file.name,
      status: 'pending',
      filename: file.name,
      error: null,
      chunksTotal: null,
      chunksDone: null,
      startedAt: null,
    }
    writeDocuments([...readDocuments(), document])
    simulateIngestion(document.id)
    return document
  },

  async remove(id) {
    await delay(200)
    writeDocuments(readDocuments().filter((doc) => doc.id !== id))
  },
}
