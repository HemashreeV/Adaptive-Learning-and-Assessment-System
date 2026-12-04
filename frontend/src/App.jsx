import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/common/ProtectedRoute'

// Pages
import LandingPage      from './pages/LandingPage'
import LoginPage        from './pages/LoginPage'
import RegisterPage     from './pages/RegisterPage'
import DashboardPage    from './pages/DashboardPage'
import SubjectsPage     from './pages/SubjectsPage'
import DiagnosticPage   from './pages/DiagnosticPage'
import LearningPlanPage from './pages/LearningPlanPage'
import TutorPage        from './pages/TutorPage'
import QuizPage         from './pages/QuizPage'
import ProgressPage     from './pages/ProgressPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        {/* Global toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontFamily: 'var(--font)', fontSize: '14px' },
          }}
        />

        <Routes>
          {/* Public */}
          <Route path="/"         element={<LandingPage />} />
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected — require auth */}
          <Route path="/dashboard"            element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/subjects"             element={<ProtectedRoute><SubjectsPage /></ProtectedRoute>} />
          <Route path="/diagnostic/:subjectId" element={<ProtectedRoute><DiagnosticPage /></ProtectedRoute>} />
          <Route path="/plan/:subjectId"      element={<ProtectedRoute><LearningPlanPage /></ProtectedRoute>} />
          <Route path="/tutor"               element={<ProtectedRoute><TutorPage /></ProtectedRoute>} />
          <Route path="/quiz/:quizId"        element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
          <Route path="/progress"            element={<ProtectedRoute><ProgressPage /></ProtectedRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
