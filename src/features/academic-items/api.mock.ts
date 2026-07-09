import type { AcademicItem, AcademicItemsApi } from './types'

/** Dados estaticos para desenvolver sem backend. Ativado por VITE_AUTH_MOCK=true. */

const atraso = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const SEED: AcademicItem[] = [
  {
    id: 'ai1',
    moduleId: 'm1',
    title: 'Resumo teórico',
    description: null,
    appliesAt: '2026-02-10',
    isGraded: false,
  },
  {
    id: 'ai2',
    moduleId: 'm1',
    title: 'Prova 1',
    description: null,
    appliesAt: '2026-02-24',
    isGraded: true,
  },
]

export const mockAcademicItemsApi: AcademicItemsApi = {
  async listByModule(moduleId) {
    await atraso()
    return SEED.filter((a) => a.moduleId === moduleId)
  },
}
