import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Timer, AlertCircle } from 'lucide-react'
import DashboardLayout  from '../components/common/DashboardLayout'
import QuizQuestion     from '../components/assessment/QuizQuestion'
import QuizResults      from '../components/assessment/QuizResults'
import LoadingSpinner   from '../components/common/LoadingSpinner'
import { assessmentApi } from '../api/assessment'
import { formatDuration } from '../utils/helpers'

/* Stub diagnostic questions (shown when backend is not connected) */
const STUB_QUESTIONS = [
  { id: 1, text: 'What is the value of x in: 2x + 6 = 14?', options: ['4', '7', '3', '8'], correctIndex: 0 },
  { id: 2, text: 'Which of the following is a prime number?', options: ['9', '15', '17', '21'], correctIndex: 2 },
  { id: 3, text: 'What is the area of a circle with radius 5?', options: ['25π', '10π', '5π', '15π'], correctIndex: 0 },
  { id: 4, text: 'Simplify: (3² + 4²)^0.5', options: ['5', '7', '6', '25'], correctIndex: 0 },
  { id: 5, text: 'If f(x) = 2x − 3, what is f(4)?', options: ['5', '11', '8', '6'], correctIndex: 0 },
]

const TIMER_START = 60 * 10 // 10 minutes

export default function DiagnosticPage() {
  const { subjectId } = useParams()
  const navigate       = useNavigate()

  const [questions, setQuestions]  = useState([])
  const [loading, setLoading]      = useState(true)
  const [apiDown, setApiDown]      = useState(false)

  const [current, setCurrent]      = useState(0)
  const [answers, setAnswers]      = useState({})    // { questionId: selectedIndex }
  const [submitted, setSubmitted]  = useState(false)
  const [results, setResults]      = useState(null)
  const [timer, setTimer]          = useState(TIMER_START)

  /* Load questions */
  useEffect(() => {
    assessmentApi.getDiagnostic(subjectId)
      .then((res) => { setQuestions(res.data.questions); setApiDown(false) })
      .catch(() => { setQuestions(STUB_QUESTIONS); setApiDown(true) })
      .finally(() => setLoading(false))
  }, [subjectId])

  /* Countdown timer */
  useEffect(() => {
    if (submitted || loading) return
    if (timer <= 0) { handleSubmit(); return }
    const id = setInterval(() => setTimer((t) => t - 1), 1000)
    return () => clearInterval(id)
  }, [timer, submitted, loading])

  function handleSelect(idx) {
    const q = questions[current]
    setAnswers((prev) => ({ ...prev, [q.id]: idx }))
  }

  async function handleSubmit() {
    if (submitted) return
    setSubmitted(true)

    const payload = Object.entries(answers).map(([qId, optIdx]) => ({
      questionId: parseInt(qId),
      selectedIndex: optIdx,
    }))

    try {
      const res = await assessmentApi.submitDiagnostic(subjectId, payload)
      setResults(res.data)
    } catch {
      // Calculate locally from stub
      let correct = 0
      questions.forEach((q) => {
        if (answers[q.id] === q.correctIndex) correct++
      })
      const score = Math.round((correct / questions.length) * 100)
      setResults({ score, correct, wrong: questions.length - correct - 0, skipped: 0, total: questions.length })
    }
  }

  const timerClass = timer < 60 ? 'danger' : timer < 180 ? 'warning' : ''

  if (loading) return <DashboardLayout><LoadingSpinner center size="lg" /></DashboardLayout>

  if (submitted && results) {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: 640, margin: '40px auto' }}>
          <QuizResults
            score={results.score}
            correct={results.correct}
            wrong={results.wrong}
            skipped={results.skipped || 0}
            total={results.total || questions.length}
            title="Diagnostic Complete!"
            nextPath={`/plan/${subjectId}`}
            nextLabel="View your personalised plan"
          />
        </div>
      </DashboardLayout>
    )
  }

  const q = questions[current]

  return (
    <DashboardLayout>
      <div className="quiz-container">
        {apiDown && (
          <div className="api-banner mb-4">
            ⚠️ Demo mode — using sample questions. Connect <code>GET /api/assessment/diagnostic/{subjectId}</code>.
          </div>
        )}

        {/* Quiz header */}
        <div className="quiz-header">
          <div>
            <h2 style={{ marginBottom: 4 }}>Diagnostic Assessment</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              Helps us build your personalised learning plan.
            </p>
          </div>
          <div className={`quiz-timer ${timerClass}`}>
            <Timer size={18} />
            {formatDuration(timer)}
          </div>
        </div>

        {/* Progress bar */}
        <div className="quiz-progress">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>
            <span>{current + 1} / {questions.length}</span>
            <span>{Math.round(((current) / questions.length) * 100)}% complete</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${((current) / questions.length) * 100}%` }} />
          </div>
        </div>

        {/* Question */}
        <div className="card card-body">
          <QuizQuestion
            question={q}
            questionNumber={current + 1}
            total={questions.length}
            selected={answers[q.id] ?? null}
            onSelect={handleSelect}
          />

          <div className="quiz-actions">
            {current > 0 && (
              <button className="btn btn-ghost" onClick={() => setCurrent((c) => c - 1)}>
                ← Previous
              </button>
            )}
            {current < questions.length - 1 ? (
              <button
                className="btn btn-primary"
                onClick={() => setCurrent((c) => c + 1)}
              >
                Next →
              </button>
            ) : (
              <button
                className="btn btn-success"
                onClick={handleSubmit}
              >
                Submit Assessment
              </button>
            )}
          </div>
        </div>

        {/* Question nav dots */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 20 }}>
          {questions.map((qn, i) => (
            <button
              key={qn.id}
              onClick={() => setCurrent(i)}
              style={{
                width: 32, height: 32, borderRadius: '50%', border: '2px solid',
                borderColor: i === current ? 'var(--clr-primary)' : answers[qn.id] != null ? 'var(--clr-success)' : 'var(--border)',
                background: i === current ? 'var(--clr-primary)' : answers[qn.id] != null ? 'var(--clr-success-50)' : 'transparent',
                color: i === current ? 'white' : 'var(--text-secondary)',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
