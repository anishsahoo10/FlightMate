import axios from 'axios'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

/**
 * In development: Vite proxies /api → localhost:8080
 * In production:  VITE_API_URL must be set to the deployed backend URL
 *                 e.g. https://flightmate-backend.onrender.com
 */
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token on every request
axiosClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`

  // Let browser set Content-Type for multipart (preserves boundary)
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }

  return config
})

// Handle responses globally
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const wasLoggedIn = !!useAuthStore.getState().token
      useAuthStore.getState().logout()
      if (wasLoggedIn) {
        sessionStorage.setItem('session_expired', '1')
      }
      setTimeout(() => { window.location.href = '/login' }, 800)
    }
    return Promise.reject(error)
  }
)

export default axiosClient
