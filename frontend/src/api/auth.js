/**
 * Auth API — maps to Flask /api/auth/* endpoints.
 * Backend teammate: implement these routes in your Flask app.
 *
 * POST /api/auth/login    → { user, token }
 * POST /api/auth/register → { user, token }
 * POST /api/auth/logout
 * GET  /api/auth/profile  → { user }
 * PUT  /api/auth/profile  → { user }
 */
import apiClient from './apiClient'

export const authApi = {
  login:         (data)  => apiClient.post('/auth/login', data),
  register:      (data)  => apiClient.post('/auth/register', data),
  logout:        ()      => apiClient.post('/auth/logout'),
  getProfile:    ()      => apiClient.get('/auth/profile'),
  updateProfile: (data)  => apiClient.put('/auth/profile', data),
}
