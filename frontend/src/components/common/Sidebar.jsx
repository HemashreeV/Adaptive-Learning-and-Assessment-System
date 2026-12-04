import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  MessageCircle,
  TrendingUp,
  LogOut,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../utils/helpers'
import toast from 'react-hot-toast'

const NAV_SECTIONS = [
  {
    label: 'Main',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/subjects',  icon: BookOpen,         label: 'Subjects' },
      { to: '/progress',  icon: TrendingUp,       label: 'My Progress' },
    ],
  },
  {
    label: 'AI Tools',
    items: [
      { to: '/tutor', icon: MessageCircle, label: 'AI Tutor' },
    ],
  },
]

export default function Sidebar({ open, onClose }) {
  const location = useLocation()
  const navigate  = useNavigate()
  const { user, logout } = useAuth()

  function handleLogout() {
    logout()
    toast.success('You have been logged out.')
    navigate('/login')
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          onClick={onClose}
          aria-hidden="true"
          style={{
            position:   'fixed',
            inset:      0,
            top:        'var(--navbar-h)',
            zIndex:     85,
            background: 'rgba(0,0,0,.45)',
          }}
        />
      )}

      <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Main navigation">
        <nav className="sidebar-nav">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <div className="sidebar-section-label">{section.label}</div>

              {section.items.map((item) => {
                const Icon     = item.icon
                const isActive =
                  location.pathname === item.to ||
                  location.pathname.startsWith(item.to + '/')

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`sidebar-item${isActive ? ' active' : ''}`}
                    onClick={onClose}
                  >
                    <Icon size={18} />
                    <span>{item.label}</span>
                    {item.badge != null && (
                      <span className="sidebar-badge">{item.badge}</span>
                    )}
                  </Link>
                )
              })}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div
              className="avatar avatar-sm"
              style={{ background: 'rgba(255,255,255,.18)', color: 'white' }}
            >
              {getInitials(user?.name || 'U')}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sidebar-user-name truncate">
                {user?.name || 'Student'}
              </div>
              <div className="sidebar-user-role">
                {user?.role || 'Learner'}
              </div>
            </div>

            <button
              className="btn btn-ghost btn-icon"
              onClick={handleLogout}
              title="Log out"
              style={{ color: 'rgba(255,255,255,.5)' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
