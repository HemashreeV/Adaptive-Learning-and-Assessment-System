import { Link } from 'react-router-dom'
import { Users, BookOpen, ChevronRight } from 'lucide-react'
import { getDifficultyBadge } from '../../utils/helpers'

/**
 * SubjectCard — card in the subject selection grid.
 *
 * Props:
 *   subject  { id, name, description, emoji, difficulty, topicCount,
 *              enrolledCount, bgColor, enrolled }
 *   onEnroll (subjectId) => void
 */
export default function SubjectCard({ subject, onEnroll }) {
  const {
    id, name, description, emoji = '📚',
    difficulty = 'medium', topicCount = 0,
    enrolledCount = 0, bgColor = '#EEF2FF',
    enrolled = false,
  } = subject

  const badgeVariant = getDifficultyBadge(difficulty)

  return (
    <div className="subject-card">
      {/* Coloured banner */}
      <div className="subject-card-banner" style={{ background: bgColor }}>
        <span role="img" aria-label={name}>{emoji}</span>
      </div>

      <div className="subject-card-body">
        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 8 }}>
          <h3 className="subject-card-name">{name}</h3>
          <span className={`badge badge-${badgeVariant}`} style={{ flexShrink: 0 }}>
            {difficulty}
          </span>
        </div>

        <p className="subject-card-desc">{description}</p>

        {/* Meta row */}
        <div className="subject-card-meta">
          <span className="subject-card-topics" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <BookOpen size={12} /> {topicCount} topics
          </span>
          <span className="subject-card-topics" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Users size={12} /> {enrolledCount.toLocaleString()} learners
          </span>
        </div>

        {/* Action */}
        {enrolled ? (
          <div style={{ display: 'flex', gap: 8 }}>
            <Link
              to={`/plan/${id}`}
              className="btn btn-primary btn-sm"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              Continue <ChevronRight size={14} />
            </Link>
            <Link
              to={`/diagnostic/${id}`}
              className="btn btn-outline btn-sm"
              title="Take diagnostic quiz"
            >
              Quiz
            </Link>
          </div>
        ) : (
          <button
            className="btn btn-outline btn-full btn-sm"
            onClick={() => onEnroll?.(id)}
          >
            Enrol now
          </button>
        )}
      </div>
    </div>
  )
}
