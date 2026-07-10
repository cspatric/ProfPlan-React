/** Academic item (material/activity/evaluation) of a module (backend: /academic-items route). */
export type AcademicItem = {
  id: string
  moduleId: string
  title: string
  description: string | null
  /** Date the item starts on (metadata.starts_at). May not be set. */
  startsAt: string | null
  /** Date the item ends on (metadata.ends_at). May not be set. */
  endsAt: string | null
  /** Marks a graded evaluation vs a regular activity (metadata.is_graded). */
  isGraded: boolean
  /** Generated material body (content.markdown), shown as the item's "post". */
  content: string | null
}

/** Contract that any academic-items adapter must fulfill. */
export type AcademicItemsApi = {
  listByModule: (moduleId: string) => Promise<AcademicItem[]>
}
