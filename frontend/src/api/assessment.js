/**
 * Assessment API — maps to Flask /api/assessment/* and /api/quiz/* endpoints.
 *
 * GET  /api/assessment/diagnostic/:subjectId → { questions }
 * POST /api/assessment/diagnostic/:subjectId/submit → { score, plan }
 * GET  /api/quiz/:quizId   → { quiz, questions }
 * POST /api/quiz/:quizId/submit → { score, results }
 */
import apiClient from './apiClient'

export const assessmentApi = {
  getDiagnostic:    (subjectId)          => apiClient.get(`/assessment/diagnostic/${subjectId}`),
  submitDiagnostic: (subjectId, answers) => apiClient.post(`/assessment/diagnostic/${subjectId}/submit`, { answers }),
  getQuiz:          (quizId)             => apiClient.get(`/quiz/${quizId}`),
  submitQuiz:       (quizId, answers)    => apiClient.post(`/quiz/${quizId}/submit`, { answers }),
}
