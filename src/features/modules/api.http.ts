import { http } from '@/lib/http'
import type { Module, ModulesApi } from './types'

/**
 * Real adapter. Endpoint (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET /modules?plan_id=&limit=&offset=  -> ModuleResponse[]
 */

type ModuleResponse = {
  uuid: string
  plan_id: string
  title: string
  description: string | null
  start_at: string
  ends_at: string
}

function toModule(m: ModuleResponse): Module {
  return {
    id: m.uuid,
    planId: m.plan_id,
    title: m.title,
    description: m.description,
    startAt: m.start_at,
    endsAt: m.ends_at,
  }
}

export const httpModulesApi: ModulesApi = {
  async listByPlan(planId) {
    const data = await http<ModuleResponse[]>(`/modules?plan_id=${planId}&limit=50&offset=0`)
    return data.map(toModule)
  },
}
