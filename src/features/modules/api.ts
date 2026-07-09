import { httpModulesApi } from './api.http'
import { mockModulesApi } from './api.mock'
import type { ModulesApi } from './types'

const usarMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const modulesApi: ModulesApi = usarMock ? mockModulesApi : httpModulesApi
