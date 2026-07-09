/** Plano de ensino de uma materia (backend: modulo teaching_plans, rota /plans). */
export type Plan = {
  id: string
  subjectId: string
  startsAt: string
  endsAt: string
  classDurationMinutes: number
  classPerWeek: number
}

/** Contrato que qualquer adaptador de plans precisa cumprir. */
export type PlansApi = {
  /**
   * Todos os planos do usuario. O backend nao filtra por materia
   * (GET /plans nao aceita subject_id), entao o filtro por materia e feito
   * no client sobre esta lista.
   */
  list: () => Promise<Plan[]>
}
