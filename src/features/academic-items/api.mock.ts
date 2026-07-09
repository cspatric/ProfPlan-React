import type { AcademicItem, AcademicItemsApi } from './types'

/** Dados estaticos para desenvolver sem backend. Ativado por VITE_AUTH_MOCK=true. */

const atraso = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const SEED: AcademicItem[] = [
  { id: 'ai1', moduleId: 'm1', title: 'Resumo teórico', description: null },
  { id: 'ai2', moduleId: 'm1', title: 'Lista de exercícios', description: null },
]

export const mockAcademicItemsApi: AcademicItemsApi = {
  async listByModule(moduleId) {
    await atraso()
    return SEED.filter((a) => a.moduleId === moduleId)
  },
}
