import { apiGet, apiPost } from './client'

export async function login(username, password) {
  const form = new FormData()
  form.append('username', username)
  form.append('password', password)
  return apiPost('/api/v1/auth/login', form)
}

export function getMe() {
  return apiGet('/api/v1/auth/me')
}
