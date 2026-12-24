import { apiGet, apiPost } from './client'

export const academicApi = {
  years: () => apiGet('/api/v1/academic/years'),
  classes: () => apiGet('/api/v1/academic/classes'),
  sections: (classId) => apiGet(`/api/v1/academic/sections${classId ? `?class_id=${classId}` : ''}`),
  subjects: (classId) => apiGet(`/api/v1/academic/subjects${classId ? `?class_id=${classId}` : ''}`),
  routines: () => apiGet('/api/v1/academic/routines'),
  createYear: (body) => apiPost('/api/v1/academic/years', body),
  createClass: (body) => apiPost('/api/v1/academic/classes', body),
  createSection: (body) => apiPost('/api/v1/academic/sections', body),
}
