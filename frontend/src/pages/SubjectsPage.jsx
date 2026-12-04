import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import toast from 'react-hot-toast'
import DashboardLayout from '../components/common/DashboardLayout'
import SubjectCard     from '../components/subjects/SubjectCard'
import LoadingSpinner  from '../components/common/LoadingSpinner'
import { subjectsApi } from '../api/subjects'

const STUB_SUBJECTS = [
  { id: 'math',    name: 'Mathematics',      emoji: '➗', bgColor: '#EEF2FF', difficulty: 'medium',     topicCount: 42, enrolledCount: 3812, description: 'Algebra, geometry, calculus, statistics and more — build a rock-solid maths foundation.', enrolled: true },
  { id: 'physics', name: 'Physics',           emoji: '⚛️', bgColor: '#ECFEFF', difficulty: 'hard',       topicCount: 38, enrolledCount: 2641, description: "From Newton's laws to quantum mechanics, explore the fundamental laws of the universe.",      enrolled: true },
  { id: 'chem',    name: 'Chemistry',         emoji: '🧪', bgColor: '#FFFBEB', difficulty: 'medium',     topicCount: 35, enrolledCount: 2210, description: 'Understand atomic structure, chemical bonding, reactions, and organic chemistry.',          enrolled: false },
  { id: 'bio',     name: 'Biology',           emoji: '🌿', bgColor: '#ECFDF5', difficulty: 'easy',       topicCount: 40, enrolledCount: 2980, description: 'Dive into cells, genetics, ecosystems, human anatomy, and the science of life.',            enrolled: false },
  { id: 'cs',      name: 'Computer Science',  emoji: '💻', bgColor: '#F5F3FF', difficulty: 'hard',       topicCount: 50, enrolledCount: 4521, description: 'Programming fundamentals, data structures, algorithms, databases, and AI basics.',          enrolled: true },
  { id: 'eng',     name: 'English',           emoji: '📖', bgColor: '#FFF1F2', difficulty: 'beginner',   topicCount: 28, enrolledCount: 1750, description: 'Grammar, comprehension, essay writing, and vocabulary — perfect your English skills.',       enrolled: false },
  { id: 'hist',    name: 'History',           emoji: '🏛️', bgColor: '#FDF4FF', difficulty: 'beginner',   topicCount: 32, enrolledCount: 1340, description: 'World history from ancient civilisations to modern events — understand our past.',          enrolled: false },
  { id: 'econ',    name: 'Economics',         emoji: '📊', bgColor: '#F0FDF4', difficulty: 'medium',     topicCount: 30, enrolledCount: 1890, description: 'Micro and macroeconomics, markets, supply & demand, GDP, and global trade.',               enrolled: false },
]

const FILTERS = ['All', 'Enrolled', 'easy', 'medium', 'hard']

export default function SubjectsPage() {
  const [subjects, setSubjects]  = useState([])
  const [loading, setLoading]    = useState(true)
  const [apiDown, setApiDown]    = useState(false)
  const [search,  setSearch]     = useState('')
  const [filter,  setFilter]     = useState('All')

  useEffect(() => {
    subjectsApi.getAll()
      .then((res) => { setSubjects(res.data); setApiDown(false) })
      .catch(() => { setSubjects(STUB_SUBJECTS); setApiDown(true) })
      .finally(() => setLoading(false))
  }, [])

  async function handleEnrol(id) {
    try {
      await subjectsApi.enroll(id)
      setSubjects((prev) =>
        prev.map((s) => s.id === id ? { ...s, enrolled: true } : s)
      )
      toast.success('Enrolled successfully!')
    } catch {
      if (apiDown) {
        // Optimistic update for demo
        setSubjects((prev) =>
          prev.map((s) => s.id === id ? { ...s, enrolled: true } : s)
        )
        toast.success('Enrolled! (Demo mode — no backend)')
      } else {
        toast.error('Enrolment failed. Please try again.')
      }
    }
  }

  const filtered = subjects.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase())
    const matchFilter =
      filter === 'All'      ? true :
      filter === 'Enrolled' ? s.enrolled :
      s.difficulty === filter
    return matchSearch && matchFilter
  })

  return (
    <DashboardLayout>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Subjects</h1>
          <p className="page-subtitle">Explore and enrol in subjects to start your personalised learning journey.</p>
        </div>
      </div>

      {apiDown && (
        <div className="api-banner">
          ⚠️ Showing sample subjects — connect Flask <code>GET /api/subjects</code> to load real data.
        </div>
      )}

      {/* Search + filter bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-card)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 14px', flex: 1, maxWidth: 360 }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            placeholder="Search subjects…"
            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 14, color: 'var(--text-primary)', width: '100%' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner center size="lg" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>No subjects found</h3>
          <p>Try a different search term or filter.</p>
          <button className="btn btn-primary" onClick={() => { setSearch(''); setFilter('All') }}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {filtered.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              onEnroll={handleEnrol}
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}
