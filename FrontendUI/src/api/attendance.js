import { apiGet } from './client'

export const attendanceApi = {
  summary: () => apiGet('/api/v1/attendance/students/summary'),
  employeeDashboard: () => apiGet('/api/v1/attendance/employees/daily-dashboard'),
  leaves: () => apiGet('/api/v1/leaves'),
}
