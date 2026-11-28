import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { Timer } from 'lucide-react'
import DashboardLayout  from '../components/common/DashboardLayout'
import QuizQuestion     from '../components/assessment/QuizQuestion'
import QuizResults      from '../components/assessment/QuizResults'
import LoadingSpinner   from '../components/common/LoadingSpinner'
import { assessmentApi } from '../api/assessment'
import { formatDuration } from '../utils/helpers'

const STUB_QUIZ = {
  title: 'Practice Quiz — Quadratic Equations',
  questions: [
    { id: 1, text: 'Solve: x² − 5x + 6 = 0', options: ['x = 2 or x = 3', 'x = −2 or x = −3', 'x = 1 or x = 6', 'x = 2 or x = −3'], correctIndex: 0 },
    { id: 2, text: 'What is the discriminant of 2x² + 3x − 2 = 0?', options: ['25', '17', '−7', '0'], correctIndex: 0 },
    { id: 3, text: 'Which method cannot solve every quadratic equation?', options: ['Factoring', 'Quadratic formula', 'Completing the square', 'All can'], correctIndex: 0 },
    { id: 4, text: 'The sum of roots of ax² + bx + c = 0 is:', options: ['−b/a', 'b/a', 'c/a', '−c/a'], correctIndex: 0 },
    { id: 5, text: 'How many real roots does x² + 1 = 0 have?', options: ['0', '1', '2', '∞'], correctIndex: 0 },
  ],
}

const TIMER_SECONDS = 60 * 15 // 15 minutes

export default function QuizPage() {
  const { quizId } = useParams()

  const [quiz, setQuiz]           = useState(null)
  const [loading, setLoading]     = useState(true)
  const [apiDown, setApiDown]     = useState(false)

  const [current, setCurrent]     = useState(0)
  const [answers, setAnswers]     = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [results, setResults]     = useState(null)
  const [timer, setTimer]         = useState(TIMER_SECONDS)
  const [revealed, setRevealed]   = useState(false)

  useEffect(() => {
    assessmentApi.getQuiz(quizId)
      .then((res) => { setQuiz(res.data); setApiDown(false) })
      .catch(() => { setQuiz(STUB_QUIZ); setApiDown(true) })
      .finally(() => setLoading(false))
  }, [quizId])

  useEffect(() => {
    if (submitted || loading || !quiz) return
    if (timer <= 0) { handleSubmit(); return }
    const id = setInterval(() => setTimer((t) => t - 1), 1000)
    return () => clearInterval(id)
  }, [timer, submitted, loading, quiz])

  function handleSelect(idx) {
    const q = quiz.questions[current]
    if (submitted) return
    setAnswers((prev) => ({ ...prev, [q.id]: idx }))
  }

  async function handleSubmit() {
    if (submitted) return
    setSubmitted(true)
    setRevealed(true)

    const payload = Object.entries(answers).map(([qId, optIdx]) => ({
      questionId: parseInt(qId), selectedIndex: optIdx,
    }))

    try {
      const res = await assessmentApi.submitQuiz(quizId, payload)
      setResults(res.data)
    } catch {
      let correct = 0
      quiz.questions.forEach((q) => {
        if (answers[q.id] === q.correctIndex) correct++
      })
      const score = Math.round((correct / quiz.questions.length) * 100)
      setResults({ score, correct, wrong: quiz.questions.length - correct, skipped: 0, total: quiz.questions.length })
    }
  }

  const timerClass = timer < 60 ? 'danger' : timer < 300 ? 'warning' : ''

  if (loading) return <DashboardLayout><LoadingSpinner center size="lg" /></DashboardLayout>

  if (submitted && results) {
    return (
      <DashboardLayout>
        <div style={{ maxWidth: 640, margin: '40px auto' }}>
          <QuizResults
            score={results.score}
            correct={results.correct}
            wrong={results.wrong}
            skipped={results.skipped}
            total={results.total}
            title="Quiz Complete!"
            onRetry={() => { setSubmitted(false); setResults(null); setAnswers({}); setCurrent(0); setTimer(TIMER_SECONDS); setRevealed(false) }}
            nextPath="/subjects"
            nextLabel="Browse more subjects"
          />
        </div>
      </DashboardLayout>
    )
  }

  const q = quiz.questions[current]

  return (
    <DashboardLayout>
      <div className="quiz-container">
        {apiDown && (
          <div className="api-banner mb-4">
            ⚠️ Demo quiz — connect <code>GET /api/quiz/{quizId}</code> for real questions.
          </div>
        )}

        <div className="quiz-header">
          <div>
            <h2 style={{ marginBottom: 4 }}>{quiz.title}</h2>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              Select the best answer for each question.
            </p>
          </div>
          <div className={`quiz-timer ${timerClass}`}>
            <Timer size={18} />
            {formatDuration(timer)}
          </div>
        </div>

        <div className="quiz-progress">
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>
            <span>{current + 1} / {quiz.questions.length}</span>
            <span>{Object.keys(answers).length} answered</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${((current + 1) / quiz.questions.length) * 100}%` }} />
          </div>
        </div>

        <div className="card card-body">
          <QuizQuestion
            question={q}
            questionNumber={current + 1}
            total={quiz.questions.length}
            selected={answers[q.id] ?? null}
            revealed={revealed}
            correctIndex={q.correctIndex}
            onSelect={handleSelect}
          />

          <div className="quiz-actions">
            {current > 0 && (
              <button className="btn btn-ghost" onClick={() => setCurrent((c) => c - 1)}>
                ← Prev
              </button>
            )}
            {current < quiz.questions.length - 1 ? (
              <button className="btn btn-primary" onClick={() => setCurrent((c) => c + 1)}>
                Next →
              </button>
            ) : (
              <button className="btn btn-success" onClick={handleSubmit}>
                Finish Quiz
              </button>
            )}
          </div>
        </div>

        {/* Nav dots */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 20 }}>
          {quiz.questions.map((qn, i) => (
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
