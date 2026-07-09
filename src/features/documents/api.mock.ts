import type { Document, DocumentsApi } from './types'

/**
 * Simula o pipeline assincrono de ingestao (pending -> processing -> indexed)
 * para desenvolver a tela de upload sem backend/worker.
 */

const CHAVE = 'mock:documents'
const atraso = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function lerDocumentos(): Document[] {
  try {
    const bruto = localStorage.getItem(CHAVE)
    return bruto ? (JSON.parse(bruto) as Document[]) : []
  } catch {
    return []
  }
}

function gravarDocumentos(documentos: Document[]) {
  localStorage.setItem(CHAVE, JSON.stringify(documentos))
}

function atualizarStatus(id: string, status: Document['status']) {
  gravarDocumentos(lerDocumentos().map((d) => (d.id === id ? { ...d, status } : d)))
}

function simularIngestao(id: string) {
  setTimeout(() => {
    atualizarStatus(id, 'processing')
    setTimeout(() => atualizarStatus(id, 'indexed'), 2500)
  }, 1200)
}

export const mockDocumentsApi: DocumentsApi = {
  async listBySubject(subjectId) {
    await atraso(200)
    return lerDocumentos().filter((d) => d.subjectId === subjectId)
  },

  async upload({ subjectId, title, file }) {
    await atraso(500)
    const documento: Document = {
      id: crypto.randomUUID(),
      subjectId,
      title: title || file.name,
      status: 'pending',
    }
    gravarDocumentos([...lerDocumentos(), documento])
    simularIngestao(documento.id)
    return documento
  },
}
