import { tokenStorage } from '@/features/auth/token-storage'
import { http } from '@/lib/http'
import type { Subject, SubjectsApi, TeachingPlan } from './types'

/**
 * Adaptador real. Assume que o backend expoe:
 *   GET {VITE_API_URL}/subjects        -> Subject[]
 *   GET {VITE_API_URL}/teaching-plans  -> TeachingPlan[]
 * Ambos autenticados via Bearer token.
 */
export const httpSubjectsApi: SubjectsApi = {
  listSubjects: () => http<Subject[]>('/subjects', { token: tokenStorage.get() }),

  listTeachingPlans: () => http<TeachingPlan[]>('/teaching-plans', { token: tokenStorage.get() }),
}
