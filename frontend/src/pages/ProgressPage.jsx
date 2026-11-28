import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout  from '../components/common/DashboardLayout'
import ProgressTracker  from '../components/progress/ProgressTracker'
import LoadingSpinner   from '../components/common/LoadingSpinner'
import { progressApi }  from '../api/progress'

/* Stub data */
const STUB_SUBJECTS = [
  { id: 'math',    name: 'Mathematics',     emoji: '➗', completed: 2,  total: 8  },
  { id: 'physics', name: 'Physics',         emoji: '⚛️', completed: 5,  total: 10 },
  { id: 'cs',      name: 'Computer Sci.',   emoji: '💻', completed: 12, total: 15 },
]

const STUB_WEEKLY = [
  { day: 'Mon', score: 72 },
  { day: 'Tue', score: 85 },
  { day: 'Wed', score: 60 },
  { day: 'Thu', score: 90 },
  { day: 'Fri', score: 78 },
  { day: 'Sat', score: 95 },
  { day: 'Sun', score: 55 },
]

const STUB_MILESTONES = [
  { id: 1, icon: '🔥', title: '7-Day Streak',      desc: 'Study 7 days in a row',      earned: true  },
  { id: 2, icon: '🏆', title: 'First A+',           desc: 'Score 90%+ on any quiz',     earned: true  },
  { id: 3, icon: '📚', title: 'Subject Master',     desc: 'Complete a full subject',    earned: false },
  { id: 4, icon: '🤖', title: 'AI Explorer',        desc: 'Ask the tutor 10 questions', earned: false },
  { id: 5, icon: '⚡', title: 'Speed Learner',      desc: 'Finish a topic in < 15 min', earned: false },
  { id: 6, icon: '🎯', title: 'Perfect Score',      desc: 'Get 100% on a quiz',         earned: false },
]

const WEEKLY_MAX = 100

export default function ProgressPage() {
  const [subjects,    setSubjects]    = useState([])
  const [weekly,      setWeekly]      = useState([])
  const [milestones,  setMilestones]  = useState([])
  const [loading,     setLoading]     = useState(true)
  const [apiDown,     setApiDown]     = useState(false)

  useEffect(() => {
    Promise.allSettled([
      progressApi.getBySubject('all'),
      progressApi.getWeekly(),
      progressApi.getMilestones(),
    ]).then(([subjRes, weekRes, mileRes]) => {
      setSubjects(subjRes.status === 'fulfilled' ? subjRes.value.data : STUB_SUBJECTS)
      setWeekly(weekRes.status   === 'fulfilled' ? weekRes.value.data  : STUB_WEEKLY)
      setMilestones(mileRes.status === 'fulfilled' ? mileRes.value.data : STUB_MILESTONES)
      setApiDown(subjRes.status !== 'fulfilled')
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <DashboardLayout><LoadingSpinner center size="lg" /></DashboardLayout>

  const totalCompleted = subjects.reduce((acc, s) => acc + s.completed, 0)
  const totalTopics    = subjects.reduce((acc, s) => acc + s.total, 0)
  const overallPct     = totalTopics > 0 ? Math.round((totalCompleted / totalTopics) * 100) : 0
  const earnedCount    = milestones.filter((m) => m.earned).length

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1 className="page-title">My Progress</h1>
        <p className="page-subtitle">Track your learning journey across all subjects.</p>
      </div>

      {apiDown && (
        <div className="api-banner">
          ⚠️ Showing sample data — connect Flask <code>GET /api/progress/*</code> endpoints.
        </div>
      )}

      {/* Summary row */}
      <div className="stats-grid" style={{ marginBottom: 32 }}>
        {[
          { label: 'Overall Completion', value: `${overallPct}%`, icon: '📊' },
          { label: 'Topics Completed',   value: totalCompleted,   icon: '✅' },
          { label: 'Subjects Enrolled',  value: subjects.length,  icon: '📚' },
          { label: 'Badges Earned',      value: `${earnedCount}/${milestones.length}`, icon: '🏆' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ fontSize: 28 }}>{s.icon}</div>
            <div className="stat-card-value">{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        {/* Subject progress */}
        <div className="card">
          <div className="card-header">
            <h3>Subject Progress</h3>
          </div>
          <div className="card-body">
            <ProgressTracker subjects={subjects} />
          </div>
          <div className="card-footer">
            <Link to="/subjects" className="btn btn-outline btn-sm">Browse more subjects</Link>
          </div>
        </div>

        {/* Weekly scores chart */}
        <div className="card">
          <div className="card-header">
            <h3>Weekly Quiz Scores</h3>
          </div>
          <div className="card-body">
            <div className="chart-bars" style={{ height: 110, alignItems: 'flex-end' }}>
              {weekly.map((day) => (
                <div key={day.day} className="chart-bar-wrap">
                  <div
                    className="chart-bar"
                    style={{ height: 100, position: 'relative' }}
                  >
                    <div
                      className="chart-bar-fill"
                      style={{ height: `${day.score}%` }}
                    />
                  </div>
                  <div className="chart-bar-label">{day.day}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 13, color: 'var(--text-muted)' }}>
              <span>Avg: {Math.round(weekly.reduce((a, d) => a + d.score, 0) / weekly.length)}%</span>
              <span>Best: {Math.max(...weekly.map((d) => d.score))}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header">
          <h3>🏆 Milestones &amp; Badges</h3>
        </div>
        <div className="card-body">
          <div className="milestone-grid">
            {milestones.map((m) => (
              <div
                key={m.id}
                className={`milestone-card ${m.earned ? 'earned' : 'locked'}`}
              >
                <div className="milestone-icon">{m.icon}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)', marginBottom: 2 }}>{m.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{m.desc}</div>
                  {m.earned && (
                    <span className="badge badge-warning" style={{ marginTop: 6 }}>✓ Earned</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
