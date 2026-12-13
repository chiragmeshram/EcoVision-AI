import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ecovision_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || ''
      const isAuthEndpoint =
        requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register')
      if (!isAuthEndpoint) {
        localStorage.removeItem('ecovision_token')
        localStorage.removeItem('ecovision_user')
        window.dispatchEvent(new Event('ecovision:unauthorized'))
      }
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register: (payload) => api.post('/api/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/api/auth/login', payload).then((r) => r.data),
  me: () => api.get('/api/auth/me').then((r) => r.data),
}

export const wasteAPI = {
  analyze: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post('/api/waste/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
  history: (params = {}) => api.get('/api/waste/history', { params }).then((r) => r.data),
  getById: (recordId) => api.get(`/api/waste/${recordId}`).then((r) => r.data),
  deleteById: (recordId) => api.delete(`/api/waste/${recordId}`).then((r) => r.data),
  fetchImageBlobUrl: async (recordId) => {
    const response = await api.get(`/api/waste/${recordId}/image`, {
      responseType: 'blob',
    })
    return URL.createObjectURL(response.data)
  },
}

export const recommendationsAPI = {
  list: () => api.get('/api/recommendations').then((r) => r.data),
  getByCategory: (category) => api.get(`/api/recommendations/${category}`).then((r) => r.data),
}

export const dashboardAPI = {
  stats: () => api.get('/api/dashboard/stats').then((r) => r.data),
  health: () => api.get('/api/health').then((r) => r.data),
}

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail) && detail.length > 0) {
    return detail.map((item) => item.msg || String(item)).join(', ')
  }
  return error?.message || fallback
}

export default api
