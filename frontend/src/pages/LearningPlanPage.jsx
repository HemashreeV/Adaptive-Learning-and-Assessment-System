import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { BookOpen, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../components/common/DashboardLayout'
import TopicCard       from '../components/learning/TopicCard'
import LoadingSpinner  from '../components/common/LoadingSpinner'
import { learningApi } from '../api/learning'
import toast from 'react-hot-toast'

const STUB_TOPICS = [
  { id: 1, title: 'Introduction to Algebra',          description: 'Variables, expressions, and equations',          duration: '25 min', status: 'completed' },
  { id: 2, title: 'Linear Equations',                  description: 'Solving one- and two-variable equations',        duration: '30 min', status: 'completed' },
  { id: 3, title: 'Quadratic Equations',               description: 'Factoring, quadratic formula, discriminant',     duration: '40 min', status: 'active'    },
  { id: 4, title: 'Polynomials',                       description: 'Adding, subtracting, multiplying polynomials',   duration: '35 min', status: 'available' },
  { id: 5, title: 'Exponential and Logarithmic Functions', description: 'Laws of exponents, log rules',                duration: '45 min', status: 'locked'    },
  { id: 6, title: 'Coordinate Geometry',               description: 'Plotting, distance, mid-point formulas',        duration: '30 min', status: 'locked'    },
  { id: 7, title: 'Trigonometry Basics',               description: 'Sine, cosine, tangent and identities',          duration: '50 min', status: 'locked'    },
  { id: 8, title: 'Statistics & Probability',          description: 'Mean, median, mode, basic probability',         duration: '40 min', status: 'locked'    },
]

const SUBJECT_NAMES = {
  math: 'Mathematics', physics: 'Physics', chem: 'Chemistry',
  bio: 'Biology', cs: 'Computer Science', eng: 'English',
}

export default function LearningPlanPage() {
  const { subjectId } = useParams()

  const [topics, setTopics]   = useState([])
  const [loading, setLoading] = useState(true)
  const [apiDown, setApiDown] = useState(false)

  useEffect(() => {
    learningApi.getPlan(subjectId)
      .then((res) => { setTopics(res.data.topics); setApiDown(false) })
      .catch(() => { setTopics(STUB_TOPICS); setApiDown(true) })
      .finally(() => setLoading(false))
  }, [subjectId])

  async function handleStart(topicId) {
    try {
      await learningApi.markTopicComplete(topicId)
      setTopics((prev) =>
        prev.map((t) => {
          if (t.id === topicId) return { ...t, status: 'completed' }
          if (prev.find((p) => p.id === topicId)?.status === 'active') {
            const idx = prev.findIndex((p) => p.id === topicId)
            if (prev.indexOf(t) === idx + 1) return { ...t, status: 'active' }
          }
          return t
        })
      )
      toast.success('Topic marked as complete!')
    } catch {
      toast.success('Opening topic… (Demo mode)')
    }
  }

  const completed = topics.filter((t) => t.status === 'completed').length
  const pct       = topics.length > 0 ? Math.round((completed / topics.length) * 100) : 0
  const subjectName = SUBJECT_NAMES[subjectId] ?? subjectId

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Back link */}
        <Link to="/subjects" className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }}>
          <ArrowLeft size={14} /> Back to Subjects
        </Link>

        {/* Page header */}
        <div className="page-header-row" style={{ marginBottom: 24 }}>
          <div>
            <h1 className="page-title">{subjectName} — Learning Plan</h1>
            <p className="page-subtitle">Your personalised topic roadmap based on your diagnostic results.</p>
          </div>
          <Link to={`/diagnostic/${subjectId}`} className="btn btn-outline btn-sm">
            Re-take diagnostic
          </Link>
        </div>

        {apiDown && (
          <div className="api-banner mb-4">
            ⚠️ Demo plan — connect <code>GET /api/learning/plan/{subjectId}</code> for real data.
          </div>
        )}

        {/* Progress overview */}
        <div className="card card-body mb-6" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>Overall Progress</span>
              <span style={{ fontWeight: 700, color: 'var(--clr-primary)' }}>{pct}%</span>
            </div>
            <div className="progress-bar" style={{ height: 10 }}>
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
              {completed} of {topics.length} topics completed
            </div>
          </div>

          <div style={{ display: 'flex', gap: 24, flexShrink: 0 }}>
            {[
              { label: 'Completed', count: topics.filter(t => t.status === 'completed').length, color: 'var(--clr-success)' },
              { label: 'In progress', count: topics.filter(t => t.status === 'active').length,    color: 'var(--clr-primary)' },
              { label: 'Remaining',   count: topics.filter(t => t.status === 'locked' || t.status === 'available').length, color: 'var(--text-muted)' },
            ].map((s) => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: s.color }}>{s.count}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Topic list */}
        {loading ? (
          <LoadingSpinner center size="lg" />
        ) : (
          <div>
            <div className="section-label">Topics in order</div>
            {topics.map((topic, i) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                index={i + 1}
                onStart={handleStart}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
