import { httpNotificationsApi } from './api.http'
import { mockNotificationsApi } from './api.mock'
import type { NotificationsApi } from './types'

const useMock = import.meta.env.VITE_AUTH_MOCK === 'true'

export const notificationsApi: NotificationsApi = useMock
  ? mockNotificationsApi
  : httpNotificationsApi
