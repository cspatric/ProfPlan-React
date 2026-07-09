import type { SubjectsApi } from './types'

/** Dados estaticos para desenvolver sem backend. Ativado por VITE_AUTH_MOCK=true. */

const atraso = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

export const mockSubjectsApi: SubjectsApi = {
  async listSubjects() {
    await atraso()
    return [
      { id: '1', name: 'Mathematic', description: 'Mathematic Class' },
      { id: '2', name: 'Portuguese', description: 'Portuguese Class' },
      { id: '3', name: 'Sports', description: 'Sports Class' },
    ]
  },

  async listTeachingPlans() {
    await atraso()
    return Array.from({ length: 4 }, (_, i) => ({
      id: String(i + 1),
      title: 'Planos de Ensino',
      scheduleLabel: '1 Esta semana',
    }))
  },
}
