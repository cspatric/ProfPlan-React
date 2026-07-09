import { httpAcademicItemsApi } from './api.http'
import { mockAcademicItemsApi } from './api.mock'
import type { AcademicItemsApi } from './types'

const usarMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const academicItemsApi: AcademicItemsApi = usarMock
  ? mockAcademicItemsApi
  : httpAcademicItemsApi
