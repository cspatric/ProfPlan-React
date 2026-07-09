/** Module (unit) of a teaching plan (backend: /modules route). */
export type Module = {
  id: string
  planId: string
  title: string
  description: string | null
  startAt: string
  endsAt: string
}

/** Contract that any modules adapter must fulfill. */
export type ModulesApi = {
  listByPlan: (planId: string) => Promise<Module[]>
}
