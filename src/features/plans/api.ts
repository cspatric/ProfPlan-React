import { httpPlansApi } from './api.http'
import { mockPlansApi } from './api.mock'
import type { PlansApi } from './types'

const usarMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const plansApi: PlansApi = usarMock ? mockPlansApi : httpPlansApi
