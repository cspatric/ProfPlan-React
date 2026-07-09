import type { Module, ModulesApi } from './types'

/** Dados estaticos para desenvolver sem backend. Ativado por VITE_AUTH_MOCK=true. */

const atraso = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

const SEED: Module[] = [
  {
    id: 'm1',
    planId: 'p1',
    title: 'Fundamentos e Revisão',
    description: 'Aplicação de matéria simples abordando pontos e tópicos introdutórios.',
    startAt: '2026-02-02',
    endsAt: '2026-03-02',
  },
  {
    id: 'm2',
    planId: 'p1',
    title: 'Aprofundamento',
    description: 'Conteúdos com maior complexidade e exercícios práticos.',
    startAt: '2026-03-03',
    endsAt: '2026-04-06',
  },
]

export const mockModulesApi: ModulesApi = {
  async listByPlan(planId) {
    await atraso()
    return SEED.filter((m) => m.planId === planId)
  },
}
