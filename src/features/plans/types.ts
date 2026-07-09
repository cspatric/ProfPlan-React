/** Plano de ensino de uma materia (backend: modulo teaching_plans, rota /plans). */
export type Plan = {
  id: string
  subjectId: string
  startsAt: string
  endsAt: string
  classDurationMinutes: number
  classPerWeek: number
}

/**
 * Corpo aceito por POST /plans (ver Postman: Plans / Create Plan).
 * `input` e opcional: instrucao livre para o planejador de IA que roda na
 * criacao do plano (omitir gera um plano padrao).
 */
export type PlanCreatePayload = {
  subject_id: string
  starts_at: string
  ends_at: string
  class_duration: number
  class_per_week: number
  input?: string
}

/** Contrato que qualquer adaptador de plans precisa cumprir. */
export type PlansApi = {
  /**
   * Todos os planos do usuario. O backend nao filtra por materia
   * (GET /plans nao aceita subject_id), entao o filtro por materia e feito
   * no client sobre esta lista.
   */
  list: () => Promise<Plan[]>

  create: (payload: PlanCreatePayload) => Promise<Plan>
}
