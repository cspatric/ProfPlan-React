import { httpCatalogsApi } from './api.http'
import { mockCatalogsApi } from './api.mock'
import type { CatalogsApi } from './types'

const useMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const catalogsApi: CatalogsApi = useMock ? mockCatalogsApi : httpCatalogsApi
