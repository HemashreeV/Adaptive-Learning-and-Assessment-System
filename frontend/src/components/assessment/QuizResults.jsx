import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, RotateCcw, TrendingUp } from 'lucide-react'
import { getScoreColor } from '../../utils/helpers'

/**
 * QuizResults — displayed after a quiz or diagnostic is submitted.
 *
 * Props:
 *   score     number  (0-100)
 *   correct   number
 *   wrong     number
 *   skipped   number
 *   total     number
 *   title     string
 *   onRetry   () => void   (optional)
 *   nextPath  string       (optional — e.g. '/plan/math')
 *   nextLabel string
 */
export default function QuizResults({
  score = 0,
  correct = 0,
  wrong = 0,
  skipped = 0,
  total = 0,
  title = 'Quiz Complete!',
  onRetry,
  nextPath,
  nextLabel = 'View learning plan',
}) {
  const colorClass = getScoreColor(score)
  const colorMap = {
    success: 'var(--clr-success)',
    warning: 'var(--clr-warning)',
    danger:  'var(--clr-danger)',
  }

  return (
    <div className="quiz-results animate-fade">
      <div style={{ fontSize: 48, marginBottom: 8 }}>
        {score >= 80 ? '🎉' : score >= 60 ? '👍' : '📚'}
      </div>

      <h2>{title}</h2>

      <div
        className="quiz-results-score"
        style={{ color: colorMap[colorClass] }}
      >
        {score}%
      </div>

      {/* Breakdown */}
      <div className="quiz-results-breakdown">
        <div className="quiz-results-stat">
          <div className="quiz-results-stat-value" style={{ color: 'var(--clr-success)' }}>
            {correct}
          </div>
          <div className="quiz-results-stat-label">Correct</div>
        </div>
        <div className="quiz-results-stat">
          <div className="quiz-results-stat-value" style={{ color: 'var(--clr-danger)' }}>
            {wrong}
          </div>
          <div className="quiz-results-stat-label">Wrong</div>
        </div>
        <div className="quiz-results-stat">
          <div className="quiz-results-stat-value" style={{ color: 'var(--text-muted)' }}>
            {skipped}
          </div>
          <div className="quiz-results-stat-label">Skipped</div>
        </div>
      </div>

      {/* Feedback message */}
      <p style={{ marginBottom: 28 }}>
        {score >= 80
          ? 'Outstanding! You have a strong grasp of this material.'
          : score >= 60
          ? 'Good effort! A few more practice sessions will get you there.'
          : 'Keep going — your personalised learning plan will help you improve.'}
      </p>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
        {onRetry && (
          <button className="btn btn-outline" onClick={onRetry}>
            <RotateCcw size={16} /> Retry
          </button>
        )}
        {nextPath && (
          <Link to={nextPath} className="btn btn-primary">
            <TrendingUp size={16} /> {nextLabel}
          </Link>
        )}
        <Link to="/subjects" className="btn btn-ghost">
          Back to subjects
        </Link>
      </div>
    </div>
  )
}
