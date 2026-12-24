import { apiGet } from './client'

export const accountsApi = {
  ledger: () => apiGet('/api/v1/accounts/ledger-accounts'),
  dayBook: () => apiGet('/api/v1/accounts/day-book'),
}
