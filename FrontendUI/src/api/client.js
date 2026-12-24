import { toast } from 'react-toastify'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

function getToken() {
  return localStorage.getItem('edu_expert_access_token')
}

function backendMessage(data, fallback) {
  if (typeof data?.detail === 'string') return data.detail
  if (Array.isArray(data?.detail)) return data.detail.map((item) => item.msg).join(', ')
  if (typeof data?.message === 'string') return data.message
  return fallback
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {})
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch {
    toast.error('Cannot connect to the backend server.')
    throw new Error('Cannot connect to the backend server.')
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await response.json() : await response.text()
  if (!response.ok) {
    const message = backendMessage(data, `Request failed (${response.status})`)
    toast.error(message)
    const error = new Error(message)
    error.status = response.status
    error.data = data
    throw error
  }
  return data
}

export function apiGet(path) {
  return apiRequest(path)
}

export function apiPost(path, body) {
  return apiRequest(path, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) })
}

export function apiPatch(path, body) {
  return apiRequest(path, { method: 'PATCH', body: JSON.stringify(body) })
}
