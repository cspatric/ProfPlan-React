import { http } from '@/lib/http'
import type { AcademicItem, AcademicItemsApi } from './types'

/**
 * Real adapter. Endpoint (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET /academic-items?module_id=&limit=&offset=  -> AcademicItemResponse[]
 */

type AcademicItemResponse = {
  uuid: string
  module_id: string
  title: string
  description: string | null
  metadata: {
    starts_at: string | null
    is_graded: boolean | null
  } | null
}

function toAcademicItem(a: AcademicItemResponse): AcademicItem {
  return {
    id: a.uuid,
    moduleId: a.module_id,
    title: a.title,
    description: a.description,
    appliesAt: a.metadata?.starts_at ?? null,
    isGraded: a.metadata?.is_graded ?? false,
  }
}

export const httpAcademicItemsApi: AcademicItemsApi = {
  async listByModule(moduleId) {
    const data = await http<AcademicItemResponse[]>(
      `/academic-items?module_id=${moduleId}&limit=50&offset=0`,
    )
    return data.map(toAcademicItem)
  },
}
