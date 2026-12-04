import { Link } from 'react-router-dom'
import { Bell, Search, Menu, X, BookOpen } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getInitials } from '../../utils/helpers'

export default function Navbar({ sidebarOpen, onToggleSidebar }) {
  const { user, isAuthenticated } = useAuth()

  return (
    <nav className="navbar">
      {/* Mobile sidebar toggle */}
      {isAuthenticated && (
        <button
          className="btn btn-ghost btn-icon navbar-toggle"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      )}

      {/* Brand */}
      <Link
        to={isAuthenticated ? '/dashboard' : '/'}
        className="navbar-brand"
      >
        <BookOpen size={22} />
        LearnAI
      </Link>

      {/* Search (authenticated only) */}
      {isAuthenticated && (
        <div className="navbar-search">
          <Search size={15} color="var(--text-muted)" />
          <input
            placeholder="Search topics, subjects…"
            aria-label="Search"
          />
        </div>
      )}

      {/* Right-side actions */}
      <div className="navbar-actions">
        {isAuthenticated ? (
          <>
            <button
              className="btn btn-ghost btn-icon"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={18} />
            </button>
            <div
              className="avatar avatar-sm"
              title={user?.name}
              style={{ cursor: 'default' }}
            >
              {getInitials(user?.name || 'U')}
            </div>
          </>
        ) : (
          <>
            <Link to="/login"    className="btn btn-ghost btn-sm">Sign in</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Get started</Link>
          </>
        )}
      </div>
    </nav>
  )
}
