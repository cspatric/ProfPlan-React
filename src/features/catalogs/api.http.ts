import { http } from '@/lib/http'
import type { CatalogsApi, SubjectColor, SubjectIcon } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET /icons?limit=&offset=   -> IconResponse[]
 *   GET /colors?limit=&offset=  -> ColorResponse[]
 *
 * Both catalogues are seeded and small (20 entries each), so the whole list is
 * fetched in one go and paging is not worth exposing.
 */

type IconResponse = { uuid: string; name: string; file_path: string }
type ColorResponse = { uuid: string; name: string; hex_code: string }

const PAGINATION = '?limit=100&offset=0'

export const httpCatalogsApi: CatalogsApi = {
  async listIcons() {
    const data = await http<IconResponse[]>(`/icons${PAGINATION}`)
    return data.map(
      (i): SubjectIcon => ({ id: i.uuid, name: i.name, filePath: i.file_path }),
    )
  },

  async listColors() {
    const data = await http<ColorResponse[]>(`/colors${PAGINATION}`)
    return data.map((c): SubjectColor => ({ id: c.uuid, name: c.name, hex: c.hex_code }))
  },
}
