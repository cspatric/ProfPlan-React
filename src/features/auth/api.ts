import { httpAuthApi } from './api.http'
import { mockAuthApi } from './api.mock'
import type { AuthApi } from './types'

const usarMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const authApi: AuthApi = usarMock ? mockAuthApi : httpAuthApi
