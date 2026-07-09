/** Item academico (material/atividade/avaliacao) de um modulo (backend: rota /academic-items). */
export type AcademicItem = {
  id: string
  moduleId: string
  title: string
  description: string | null
  /** Data em que o item deve ser aplicado (metadata.starts_at). Pode nao ter sido definida. */
  appliesAt: string | null
  /** Indica avaliacao (nota) vs atividade comum (metadata.is_graded). */
  isGraded: boolean
}

/** Contrato que qualquer adaptador de academic-items precisa cumprir. */
export type AcademicItemsApi = {
  listByModule: (moduleId: string) => Promise<AcademicItem[]>
}
