/** Modulo (unidade) de um plano de ensino (backend: rota /modules). */
export type Module = {
  id: string
  planId: string
  title: string
  description: string | null
  startAt: string
  endsAt: string
}

/** Contrato que qualquer adaptador de modules precisa cumprir. */
export type ModulesApi = {
  listByPlan: (planId: string) => Promise<Module[]>
}
