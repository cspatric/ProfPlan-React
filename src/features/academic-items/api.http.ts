import { http } from '@/lib/http'
import type { AcademicItem, AcademicItemsApi } from './types'

/**
 * Adaptador real. Endpoint (prefixado por VITE_API_URL, ex. /api/v1):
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

function paraAcademicItem(a: AcademicItemResponse): AcademicItem {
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
    const dados = await http<AcademicItemResponse[]>(
      `/academic-items?module_id=${moduleId}&limit=50&offset=0`,
    )
    return dados.map(paraAcademicItem)
  },
}
