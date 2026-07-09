import { httpSubjectsApi } from './api.http'
import { mockSubjectsApi } from './api.mock'
import type { SubjectsApi } from './types'

const useMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const subjectsApi: SubjectsApi = useMock ? mockSubjectsApi : httpSubjectsApi
