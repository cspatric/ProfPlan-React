export type Subject = {
  id: string
  name: string
  description: string
}

export type TeachingPlan = {
  id: string
  title: string
  /** Rotulo de periodicidade exibido no card, ex.: "1 Esta semana". */
  scheduleLabel: string
}

/** Contrato que qualquer adaptador de subjects precisa cumprir. */
export type SubjectsApi = {
  listSubjects: () => Promise<Subject[]>
  listTeachingPlans: () => Promise<TeachingPlan[]>
}
