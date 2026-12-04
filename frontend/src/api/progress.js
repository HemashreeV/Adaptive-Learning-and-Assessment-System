/**
 * Progress API — maps to Flask /api/progress/* endpoints.
 *
 * GET /api/progress/overview          → { streak, totalScore, ... }
 * GET /api/progress/subject/:id       → { completion, topics[] }
 * GET /api/progress/weekly            → { days[] }
 * GET /api/progress/milestones        → { milestones[] }
 */
import apiClient from './apiClient'

export const progressApi = {
  getOverview:   ()   => apiClient.get('/progress/overview'),
  getBySubject:  (id) => apiClient.get(`/progress/subject/${id}`),
  getWeekly:     ()   => apiClient.get('/progress/weekly'),
  getMilestones: ()   => apiClient.get('/progress/milestones'),
}
