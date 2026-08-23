import { httpUsageApi } from './api.http'
import { mockUsageApi } from './api.mock'
import type { UsageApi } from './types'

const useMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const usageApi: UsageApi = useMock ? mockUsageApi : httpUsageApi
