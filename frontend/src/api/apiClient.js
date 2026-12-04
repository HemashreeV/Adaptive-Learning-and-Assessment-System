/**
 * Axios instance for the Flask REST API.
 *
 * In development the Vite dev-server proxies /api/* → http://localhost:5000
 * (see vite.config.js). In production set VITE_API_BASE_URL to your deployed
 * Flask URL.
 */
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

/* ── Request: attach JWT token ── */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (err) => Promise.reject(err)
)

/* ── Response: handle 401 globally ── */
apiClient.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default apiClient
