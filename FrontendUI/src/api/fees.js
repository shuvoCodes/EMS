import { apiGet, apiPost } from './client'

export const feesApi = {
  heads: () => apiGet('/api/v1/fees/heads'),
  bills: () => apiGet('/api/v1/fees/bills'),
  collection: () => apiGet('/api/v1/fees/reports/collection'),
  createHead: (body) => apiPost('/api/v1/fees/heads', body),
}
