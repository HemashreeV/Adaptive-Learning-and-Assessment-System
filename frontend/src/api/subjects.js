/**
 * Subjects API — maps to Flask /api/subjects/* endpoints.
 *
 * GET  /api/subjects          → list of all subjects
 * GET  /api/subjects/:id      → single subject
 * POST /api/subjects/:id/enroll
 * GET  /api/subjects/enrolled → user's enrolled subjects
 */
import apiClient from './apiClient'

export const subjectsApi = {
  getAll:      ()   => apiClient.get('/subjects'),
  getById:     (id) => apiClient.get(`/subjects/${id}`),
  enroll:      (id) => apiClient.post(`/subjects/${id}/enroll`),
  getEnrolled: ()   => apiClient.get('/subjects/enrolled'),
}
