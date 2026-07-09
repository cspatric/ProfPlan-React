import { httpDocumentsApi } from './api.http'
import { mockDocumentsApi } from './api.mock'
import type { DocumentsApi } from './types'

const useMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const documentsApi: DocumentsApi = useMock ? mockDocumentsApi : httpDocumentsApi
