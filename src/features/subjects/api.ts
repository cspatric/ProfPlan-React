import { httpSubjectsApi } from './api.http'
import { mockSubjectsApi } from './api.mock'
import type { SubjectsApi } from './types'

const usarMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const subjectsApi: SubjectsApi = usarMock ? mockSubjectsApi : httpSubjectsApi
