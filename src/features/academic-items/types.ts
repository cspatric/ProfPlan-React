/** Academic item (material/activity/evaluation) of a module (backend: /academic-items route). */
export type AcademicItem = {
  id: string
  moduleId: string
  title: string
  description: string | null
  /** Date the item should be applied on (metadata.starts_at). May not be set. */
  appliesAt: string | null
  /** Marks a graded evaluation vs a regular activity (metadata.is_graded). */
  isGraded: boolean
}

/** Contract that any academic-items adapter must fulfill. */
export type AcademicItemsApi = {
  listByModule: (moduleId: string) => Promise<AcademicItem[]>
}
