/**
 * Learning Plan API — maps to Flask /api/learning/* endpoints.
 *
 * GET  /api/learning/plan/:subjectId     → { topics[] }
 * POST /api/learning/topics/:id/complete
 * GET  /api/learning/topics/:id/resources → { resources[] }
 */
import apiClient from './apiClient'

export const learningApi = {
  getPlan:            (subjectId) => apiClient.get(`/learning/plan/${subjectId}`),
  markTopicComplete:  (topicId)   => apiClient.post(`/learning/topics/${topicId}/complete`),
  getResources:       (topicId)   => apiClient.get(`/learning/topics/${topicId}/resources`),
}
