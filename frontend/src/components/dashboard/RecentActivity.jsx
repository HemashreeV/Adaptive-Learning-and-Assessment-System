import { formatDate } from '../../utils/helpers'

const TYPE_ICONS = {
  quiz:        { icon: '📝', color: '#EEF2FF', text: '#4F46E5' },
  lesson:      { icon: '📖', color: '#ECFDF5', text: '#10B981' },
  diagnostic:  { icon: '🔬', color: '#FFFBEB', text: '#F59E0B' },
  achievement: { icon: '🏆', color: '#FEF3C7', text: '#D97706' },
  default:     { icon: '⚡', color: '#F1F5F9', text: '#64748B' },
}

/**
 * RecentActivity — ordered list of the user's last N activities.
 *
 * Props:
 *   activities  Array<{ id, type, title, description, createdAt }>
 */
export default function RecentActivity({ activities = [] }) {
  if (!activities.length) {
    return (
      <div className="empty-state" style={{ padding: '32px 16px' }}>
        <div className="empty-state-icon">🎯</div>
        <h3>No activity yet</h3>
        <p>Start a subject or take a quiz to see your activity here.</p>
      </div>
    )
  }

  return (
    <ul style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {activities.map((item) => {
        const meta = TYPE_ICONS[item.type] ?? TYPE_ICONS.default
        return (
          <li
            key={item.id}
            style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}
          >
            <div
              style={{
                width: 38, height: 38, borderRadius: '50%',
                background: meta.color, flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18,
              }}
            >
              {meta.icon}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>
                {item.title}
              </div>
              {item.description && (
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {item.description}
                </div>
              )}
            </div>

            <div style={{ fontSize: 12, color: 'var(--text-muted)', flexShrink: 0 }}>
              {item.createdAt ? formatDate(item.createdAt) : 'Today'}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
