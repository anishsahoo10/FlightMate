import axios from 'axios'
import { useAuthStore } from '../store/authStore'

/**
 * Central Axios instance.
 * - Base URL proxied to Spring Boot via vite.config.js (/api → localhost:8080)
 * - Request interceptor attaches JWT Bearer token on every request
 * - Response interceptor handles 401 (auto-logout)
 */
const axiosClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach token + handle multipart correctly
axiosClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  // Let the browser set Content-Type automatically for FormData (multipart)
  // so the boundary is correctly included. Remove our default json header.
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }

  return config
})

// Handle 401 globally
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default axiosClient
