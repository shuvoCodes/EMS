import { apiGet, apiPost } from './client'

export const noticesApi = {
  list: () => apiGet('/api/v1/notices'),
  create: (body) => apiPost('/api/v1/notices', body),
}
