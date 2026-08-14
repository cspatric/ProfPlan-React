export type Subject = {
  id: string
  name: string
  description: string
  knowledgeArea: string | null
  /** Chosen from the seeded catalogues (backend: /icons and /colors). */
  iconId: string | null
  colorId: string | null
}

/** Body accepted by POST /subjects (see Postman: Subjects / Create Subject). */
export type SubjectCreatePayload = {
  name: string
  description?: string
  knowledge_area?: string
  icon_id?: string
  color_id?: string
}

/** Contract that any subjects adapter must fulfill. */
export type SubjectsApi = {
  listSubjects: () => Promise<Subject[]>
  getSubject: (id: string) => Promise<Subject>
  createSubject: (payload: SubjectCreatePayload) => Promise<Subject>
  /**
   * Soft-deletes the subject and, with it, its plans, modules, activities and
   * uploaded material (backend: cascade_soft_delete).
   */
  removeSubject: (id: string) => Promise<void>
}
