import type { ItemKind } from './item-kinds'

/** The language the AI writes the plan in (backend enum: PlanLanguage). */
export type PlanLanguage = 'en' | 'es' | 'pt'

/**
 * Offered explicitly rather than inferred from what the teacher types. The
 * backend used to read the language off the request, which breaks on a short
 * one — and the activities are written later, by a worker, from a prompt the
 * planner wrote, so a plan could come back in two languages at once.
 */
export const PLAN_LANGUAGES: { value: PlanLanguage; label: string }[] = [
  { value: 'pt', label: 'Português' },
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Español' },
]

/** How demanding the plan should be (backend enum: plan_level). */
export type PlanLevel = 'introductory' | 'intermediate' | 'advanced'

/**
 * The hints paraphrase what each level tells the planner (backend:
 * `_LEVEL_GUIDANCE` in `generation/domain/plan_brief.py`), because the label
 * alone does not say what will actually change in the plan.
 */
export const PLAN_LEVELS: { value: PlanLevel; label: string; hint: string }[] = [
  {
    value: 'introductory',
    label: 'Introductory',
    hint: 'No prior contact, every term defined, breadth over depth',
  },
  {
    value: 'intermediate',
    label: 'Intermediate',
    hint: 'Basics assumed, time spent applying them',
  },
  {
    value: 'advanced',
    label: 'Advanced',
    hint: 'Fluency assumed, depth, edge cases and open problems',
  },
]

/** Teaching plan for a subject (backend: teaching_plans module, /plans route). */
export type Plan = {
  id: string
  subjectId: string
  startsAt: string
  endsAt: string
  classDurationMinutes: number
  classPerWeek: number
  // What the plan should be, beyond its calendar. All optional, and all of
  // them are handed to the AI planner when the plan is created.
  level: PlanLevel | null
  audience: string | null
  objectives: string | null
  priorKnowledge: string | null
  resources: string | null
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
  level?: PlanLevel
  audience?: string
  objectives?: string
  prior_knowledge?: string
  resources?: string
  input?: string
  /** Omitted means the backend infers it from `input`, as it always did. */
  language?: PlanLanguage
  /**
   * Which of the subject's documents the AI should generate from. The backend
   * scopes the RAG search to exactly these (see the `content_ids` path in
   * `generation/application/service.py`); sending none leaves the search over
   * every document the user owns.
   */
  document_ids?: string[]
  /**
   * What the plan should be made of. A count left out means "planner decides";
   * a count of 0 means "none of that kind". `item_kinds` restricts which kinds
   * may appear at all, and empty means any.
   */
  activity_count?: number
  exam_count?: number
  assignment_count?: number
  item_kinds?: ItemKind[]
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
  /** Soft-deletes the plan and its modules and activities. */
  remove: (id: string) => Promise<void>
}
