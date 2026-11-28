import { CheckCircle, Lock, PlayCircle, Clock } from 'lucide-react'

/**
 * TopicCard — one row in the personalised learning plan.
 *
 * Props:
 *   topic  { id, title, description, duration, status }
 *          status: 'completed' | 'active' | 'locked' | 'available'
 *   index  number  (1-based)
 *   onStart (topicId) => void
 */
export default function TopicCard({ topic, index, onStart }) {
  const { id, title, description, duration, status = 'locked' } = topic

  const statusConfig = {
    completed: { label: 'Completed', icon: <CheckCircle size={16} />, badgeClass: 'badge-success' },
    active:    { label: 'In progress', icon: <PlayCircle size={16} />, badgeClass: 'badge-primary' },
    available: { label: 'Available', icon: <PlayCircle size={16} />, badgeClass: 'badge-accent' },
    locked:    { label: 'Locked', icon: <Lock size={16} />, badgeClass: 'badge-gray' },
  }

  const cfg = statusConfig[status] ?? statusConfig.locked
  const isLocked = status === 'locked'

  return (
    <div className={`topic-item ${status}`}>
      {/* Number circle */}
      <div className={`topic-num${status === 'completed' ? ' completed' : status === 'active' ? ' active' : ''}`}>
        {status === 'completed' ? <CheckCircle size={16} /> : index}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="topic-title">{title}</div>
        {description && (
          <div className="topic-meta">{description}</div>
        )}
        {duration && (
          <div className="topic-meta" style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
            <Clock size={12} /> {duration}
          </div>
        )}
      </div>

      {/* Status badge + action */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <span className={`badge ${cfg.badgeClass}`}>
          {cfg.icon} {cfg.label}
        </span>

        {!isLocked && status !== 'completed' && (
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onStart?.(id)}
          >
            {status === 'active' ? 'Continue' : 'Start'}
          </button>
        )}
      </div>
    </div>
  )
}
