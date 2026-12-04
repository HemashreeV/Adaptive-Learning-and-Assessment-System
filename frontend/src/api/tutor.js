/**
 * AI Tutor API — maps to Flask /api/tutor/* endpoints.
 *
 * POST   /api/tutor/chat    → { reply, sources[] }
 * GET    /api/tutor/history → { messages[] }
 * DELETE /api/tutor/history
 *
 * NOTE: The AI response comes entirely from the backend (Gemini / OpenAI).
 * The frontend does NOT generate or fake any AI responses.
 */
import apiClient from './apiClient'

export const tutorApi = {
  sendMessage:  (message, context = {}) => apiClient.post('/tutor/chat', { message, context }),
  getHistory:   ()                       => apiClient.get('/tutor/history'),
  clearHistory: ()                       => apiClient.delete('/tutor/history'),
}
