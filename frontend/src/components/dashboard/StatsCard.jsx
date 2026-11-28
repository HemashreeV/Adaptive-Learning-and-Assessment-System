import { TrendingUp, TrendingDown } from 'lucide-react'

/**
 * StatsCard — single metric card for the dashboard.
 *
 * Props:
 *   label    string
 *   value    string | number
 *   icon     ReactNode
 *   iconBg   CSS color string  (e.g. '#EEF2FF')
 *   iconClr  CSS color string  (e.g. '#4F46E5')
 *   change   number  (optional, % relative to last period)
 *   suffix   string  (optional, e.g. '%')
 */
export default function StatsCard({ label, value, icon, iconBg, iconClr, change, suffix = '' }) {
  const isUp = change > 0

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <div>
          <div className="stat-card-value">
            {value}{suffix}
          </div>
          <div className="stat-card-label">{label}</div>
        </div>

        <div
          className="stat-card-icon"
          style={{ background: iconBg || 'var(--clr-primary-50)' }}
        >
          <span style={{ color: iconClr || 'var(--clr-primary)' }}>
            {icon}
          </span>
        </div>
      </div>

      {change != null && (
        <div className={`stat-card-change ${isUp ? 'up' : 'down'}`}>
          {isUp ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {Math.abs(change)}% vs last week
        </div>
      )}
    </div>
  )
}
