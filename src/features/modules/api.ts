import { httpModulesApi } from './api.http'
import { mockModulesApi } from './api.mock'
import type { ModulesApi } from './types'

const useMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const modulesApi: ModulesApi = useMock ? mockModulesApi : httpModulesApi
