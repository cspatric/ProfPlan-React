import { http } from '@/lib/http'
import type { AcademicItem, AcademicItemsApi, ItemSource } from './types'

/**
 * Real adapter. Endpoint (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET /academic-items?module_id=&limit=&offset=  -> AcademicItemResponse[]
 *   GET /academic-items/{item_id}                  -> AcademicItemResponse
 *   GET /academic-items/{item_id}/sources          -> ItemSourceResponse[]
 */

type AcademicItemResponse = {
  uuid: string
  module_id: string
  title: string
  description: string | null
  content: { markdown?: string } | null
  metadata: {
    // Datetimes, not dates: "2026-07-27T00:00:00".
    starts_at: string | null
    ends_at: string | null
    is_graded: boolean | null
  } | null
  generation_status: AcademicItem['generationStatus']
}

/**
 * The backend types these as datetimes even though only the day is ever set,
 * and the rest of the app compares and groups by plain ISO days. Cutting the
 * time off here keeps that one conversion in one place; leaving it on made
 * every date in the plan silently unparseable.
 */
const toDay = (value: string | null | undefined) => value?.slice(0, 10) ?? null

function toAcademicItem(a: AcademicItemResponse): AcademicItem {
  return {
    id: a.uuid,
    moduleId: a.module_id,
    title: a.title,
    description: a.description,
    startsAt: toDay(a.metadata?.starts_at),
    endsAt: toDay(a.metadata?.ends_at),
    isGraded: a.metadata?.is_graded ?? false,
    content: a.content?.markdown ?? null,
    generationStatus: a.generation_status ?? null,
  }
}

type ItemSourceResponse = {
  rank: number
  document_id: string | null
  document_title: string | null
  section: string | null
  excerpt: string
  similarity: number | null
}

export const httpAcademicItemsApi: AcademicItemsApi = {
  async listByModule(moduleId) {
    const data = await http<AcademicItemResponse[]>(
      `/academic-items?module_id=${moduleId}&limit=50&offset=0`,
    )
    return data.map(toAcademicItem)
  },

  async getById(itemId) {
    return toAcademicItem(await http<AcademicItemResponse>(`/academic-items/${itemId}`))
  },

  async sources(itemId) {
    const data = await http<ItemSourceResponse[]>(`/academic-items/${itemId}/sources`)
    return data.map(
      (s): ItemSource => ({
        rank: s.rank,
        documentId: s.document_id,
        documentTitle: s.document_title,
        section: s.section,
        excerpt: s.excerpt,
        similarity: s.similarity,
      }),
    )
  },
}
