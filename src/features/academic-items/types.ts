/** Item academico (material/atividade) de um modulo (backend: rota /academic-items). */
export type AcademicItem = {
  id: string
  moduleId: string
  title: string
  description: string | null
}

/** Contrato que qualquer adaptador de academic-items precisa cumprir. */
export type AcademicItemsApi = {
  listByModule: (moduleId: string) => Promise<AcademicItem[]>
}
