import { apiGet, apiPost } from './client'

export const studentsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined),
    )
    return apiGet(`/api/v1/students${query.size ? `?${query}` : ''}`)
  },
  admissions: () => apiGet('/api/v1/admissions'),
  createAdmission: (body) => apiPost('/api/v1/admissions', body),
  decideAdmission: (id, body) => apiPost(`/api/v1/admissions/${id}/decide`, body),
}
