import { HttpError } from '@/lib/http'
import type { Subject, SubjectsApi } from './types'

/**
 * Dados em memoria para desenvolver sem backend. Ativado por VITE_AUTH_MOCK=true.
 * Materias criadas pelo usuario sao persistidas no localStorage, para que a
 * navegacao ate a pagina de detalhe (apos "Criar Materia") encontre os dados.
 */

const CHAVE = 'mock:subjects'

const SEED: Subject[] = [
  { id: '1', name: 'Mathematic', description: 'Mathematic Class', knowledgeArea: 'STEM' },
  { id: '2', name: 'Portuguese', description: 'Portuguese Class', knowledgeArea: 'Humanities' },
  { id: '3', name: 'Sports', description: 'Sports Class', knowledgeArea: null },
]

const atraso = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

function lerSubjects(): Subject[] {
  try {
    const bruto = localStorage.getItem(CHAVE)
    return bruto ? (JSON.parse(bruto) as Subject[]) : SEED
  } catch {
    return SEED
  }
}

function gravarSubjects(subjects: Subject[]) {
  localStorage.setItem(CHAVE, JSON.stringify(subjects))
}

export const mockSubjectsApi: SubjectsApi = {
  async listSubjects() {
    await atraso()
    return lerSubjects()
  },

  async getSubject(id) {
    await atraso(150)
    const subject = lerSubjects().find((s) => s.id === id)
    if (!subject) throw new HttpError(404, 'Matéria não encontrada')
    return subject
  },

  async createSubject(payload) {
    await atraso()
    const subject: Subject = {
      id: crypto.randomUUID(),
      name: payload.name,
      description: payload.description ?? '',
      knowledgeArea: payload.knowledge_area ?? null,
    }
    gravarSubjects([...lerSubjects(), subject])
    return subject
  },
}
