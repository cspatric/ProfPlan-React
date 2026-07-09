import { HttpError } from '@/lib/http'
import type { Subject, SubjectsApi } from './types'

/**
 * In-memory data for developing without a backend. Enabled by VITE_AUTH_MOCK=true.
 * Subjects created by the user are persisted in localStorage, so navigating
 * to the detail page (after "Create Subject") finds the data.
 */

const STORAGE_KEY = 'mock:subjects'

const SEED: Subject[] = [
  { id: '1', name: 'Mathematic', description: 'Mathematic Class', knowledgeArea: 'STEM' },
  { id: '2', name: 'Portuguese', description: 'Portuguese Class', knowledgeArea: 'Humanities' },
  { id: '3', name: 'Sports', description: 'Sports Class', knowledgeArea: null },
]

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

function readSubjects(): Subject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Subject[]) : SEED
  } catch {
    return SEED
  }
}

function writeSubjects(subjects: Subject[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects))
}

export const mockSubjectsApi: SubjectsApi = {
  async listSubjects() {
    await delay()
    return readSubjects()
  },

  async getSubject(id) {
    await delay(150)
    const subject = readSubjects().find((s) => s.id === id)
    if (!subject) throw new HttpError(404, 'Subject not found')
    return subject
  },

  async createSubject(payload) {
    await delay()
    const subject: Subject = {
      id: crypto.randomUUID(),
      name: payload.name,
      description: payload.description ?? '',
      knowledgeArea: payload.knowledge_area ?? null,
    }
    writeSubjects([...readSubjects(), subject])
    return subject
  },
}
