import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Star, CheckSquare, BookOpen, ArrowRight } from 'lucide-react'
import DashboardLayout from '../components/common/DashboardLayout'
import StatsCard       from '../components/dashboard/StatsCard'
import RecentActivity  from '../components/dashboard/RecentActivity'
import { useAuth }     from '../context/AuthContext'
import { progressApi } from '../api/progress'

/* ── Stub data (shown while backend is not connected) ── */
const STUB_STATS = {
  streak:          7,
  totalScore:      842,
  completedTopics: 24,
  subjects:        3,
}

const STUB_ACTIVITIES = [
  { id: 1, type: 'quiz',        title: 'Completed Algebra Quiz',          description: 'Score: 85% · 17/20 correct',           createdAt: null },
  { id: 2, type: 'lesson',      title: "Finished: Newton's Laws",          description: 'Physics · Chapter 3',                   createdAt: null },
  { id: 3, type: 'diagnostic',  title: 'Diagnostic Assessment: Chemistry', description: 'Score: 72% · Personalised plan created', createdAt: null },
  { id: 4, type: 'achievement', title: '🏆 Badge earned: "7-Day Streak"',  description: 'Keep the momentum going!',               createdAt: null },
  { id: 5, type: 'lesson',      title: 'Started: Organic Chemistry',       description: 'Chapter 1 — Introduction',               createdAt: null },
]

export default function DashboardPage() {
  const { user }             = useAuth()
  const [stats, setStats]    = useState(STUB_STATS)
  const [activities, setActivities] = useState(STUB_ACTIVITIES)
  const [apiDown, setApiDown] = useState(false)

  useEffect(() => {
    progressApi.getOverview()
      .then((res) => {
        setStats(res.data)
        setApiDown(false)
      })
      .catch(() => setApiDown(true))

    // Could also fetch activities from /api/progress/activities
  }, [])

  const firstName = user?.name?.split(' ')[0] ?? 'Learner'
  const hour      = new Date().getHours()
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <DashboardLayout>
      {/* Page header */}
      <div className="page-header">
        <h1 className="page-title">{greeting}, {firstName}! 👋</h1>
        <p className="page-subtitle">Here&apos;s a snapshot of your learning progress.</p>
      </div>

      {/* API banner */}
      {apiDown && (
        <div className="api-banner">
          ⚠️ Showing sample data — Flask backend at <code>localhost:5000</code> is not running.
        </div>
      )}

      {/* Stats grid */}
      <div className="stats-grid">
        <StatsCard
          label="Day Streak"
          value={stats.streak}
          icon={<Flame size={22} />}
          iconBg="#FFF7ED" iconClr="#F97316"
          change={12}
        />
        <StatsCard
          label="Total XP Points"
          value={stats.totalScore}
          icon={<Star size={22} />}
          iconBg="#FEF3C7" iconClr="#D97706"
          change={8}
        />
        <StatsCard
          label="Topics Completed"
          value={stats.completedTopics}
          icon={<CheckSquare size={22} />}
          iconBg="#ECFDF5" iconClr="#10B981"
          change={5}
        />
        <StatsCard
          label="Subjects Enrolled"
          value={stats.subjects}
          icon={<BookOpen size={22} />}
          iconBg="#EEF2FF" iconClr="#4F46E5"
        />
      </div>

      {/* Main content grid */}
      <div className="grid-2">
        {/* Recent activity */}
        <div className="card">
          <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3>Recent Activity</h3>
            <Link to="/progress" className="btn btn-ghost btn-sm">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="card-body">
            <RecentActivity activities={activities} />
          </div>
        </div>

        {/* Quick actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <div className="card-header"><h3>Quick Actions</h3></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { to: '/subjects',  label: 'Browse Subjects',       icon: '📚', color: '#EEF2FF', textColor: '#4F46E5' },
                { to: '/tutor',     label: 'Chat with AI Tutor',    icon: '🤖', color: '#ECFEFF', textColor: '#0E7490' },
                { to: '/progress',  label: 'View My Progress',      icon: '📈', color: '#ECFDF5', textColor: '#065F46' },
              ].map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                    borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                    background: a.color, transition: 'all var(--ease)',
                    color: a.textColor, fontWeight: 600, fontSize: 14,
                  }}
                  className="card-hover"
                >
                  <span style={{ fontSize: 20 }}>{a.icon}</span>
                  {a.label}
                  <ArrowRight size={14} style={{ marginLeft: 'auto' }} />
                </Link>
              ))}
            </div>
          </div>

          {/* Tip card */}
          <div className="card" style={{ background: 'linear-gradient(135deg, var(--clr-primary), #7C3AED)', border: 'none' }}>
            <div className="card-body">
              <div style={{ fontSize: 24, marginBottom: 8 }}>💡</div>
              <h3 style={{ color: 'white', marginBottom: 8 }}>Learning Tip</h3>
              <p style={{ color: 'rgba(255,255,255,.85)', fontSize: 14, marginBottom: 16 }}>
                Studies show that 20–30 minutes of focused daily study beats long weekend sessions. Keep up your streak!
              </p>
              <Link to="/subjects" className="btn btn-sm" style={{ background: 'rgba(255,255,255,.2)', color: 'white' }}>
                Start a session →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
