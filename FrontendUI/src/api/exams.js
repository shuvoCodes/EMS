import { apiGet, apiPost } from './client'

export const examsApi = {
  list: () => apiGet('/api/v1/exams'),
  create: (body) => apiPost('/api/v1/exams', body),
  schedules: (examId) => apiGet(`/api/v1/exams/${examId}/schedules`),
  results: (examId, classId) =>
    apiGet(`/api/v1/exams/${examId}/results${classId ? `?class_id=${classId}` : ''}`),
}
