/** Teaching plan for a subject (backend: teaching_plans module, /plans route). */
export type Plan = {
  id: string
  subjectId: string
  startsAt: string
  endsAt: string
  classDurationMinutes: number
  classPerWeek: number
}

/**
 * Body accepted by POST /plans (see Postman: Plans / Create Plan).
 * `input` is optional: a free-form instruction for the AI planner that runs
 * when the plan is created (omitting it generates a default plan).
 */
export type PlanCreatePayload = {
  subject_id: string
  starts_at: string
  ends_at: string
  class_duration: number
  class_per_week: number
  input?: string
}

/** Contract that any plans adapter must fulfill. */
export type PlansApi = {
  /**
   * All of the user's plans. The backend doesn't filter by subject
   * (GET /plans doesn't accept subject_id), so filtering by subject is done
   * on the client over this list.
   */
  list: () => Promise<Plan[]>

  create: (payload: PlanCreatePayload) => Promise<Plan>
}
