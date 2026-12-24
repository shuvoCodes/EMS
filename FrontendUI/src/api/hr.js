import { apiGet } from './client'

export const hrApi = {
  employees: () => apiGet('/api/v1/employees'),
  payroll: () => apiGet('/api/v1/payroll'),
}
