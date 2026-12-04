import { clamp } from '../../utils/helpers'

/**
 * ProgressTracker — collection of visual progress bars for subjects.
 *
 * Props:
 *   subjects  Array<{ id, name, emoji, completed, total, color }>
 */
export default function ProgressTracker({ subjects = [] }) {
  if (!subjects.length) {
    return (
      <div className="empty-state" style={{ padding: '32px 16px' }}>
        <div className="empty-state-icon">📊</div>
        <h3>No progress yet</h3>
        <p>Enrol in a subject and complete topics to track your progress.</p>
      </div>
    )
  }

  return (
    <div>
      {subjects.map((sub) => {
        const pct = sub.total > 0
          ? Math.round((sub.completed / sub.total) * 100)
          : 0

        const fillClass =
          pct === 100 ? 'success' :
          pct >= 50   ? '' :
          'warning'

        return (
          <div key={sub.id} className="progress-track">
            <div className="progress-track-header">
              <span className="progress-track-label">
                {sub.emoji && <span style={{ marginRight: 6 }}>{sub.emoji}</span>}
                {sub.name}
              </span>
              <span className="progress-track-pct">
                {sub.completed}/{sub.total} topics · {pct}%
              </span>
            </div>

            <div className="progress-bar">
              <div
                className={`progress-fill ${fillClass}`}
                style={{ width: `${clamp(pct, 0, 100)}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
