export type Subject = {
  id: string
  name: string
  description: string
  knowledgeArea: string | null
}

/** Corpo aceito por POST /subjects (ver Postman: Subjects / Create Subject). */
export type SubjectCreatePayload = {
  name: string
  description?: string
  knowledge_area?: string
}

/** Contrato que qualquer adaptador de subjects precisa cumprir. */
export type SubjectsApi = {
  listSubjects: () => Promise<Subject[]>
  getSubject: (id: string) => Promise<Subject>
  createSubject: (payload: SubjectCreatePayload) => Promise<Subject>
}
