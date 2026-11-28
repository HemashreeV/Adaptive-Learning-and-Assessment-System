import { Link } from 'react-router-dom'
import { BookOpen, ChevronRight, Star } from 'lucide-react'

const FEATURES = [
  { icon: '🧠', title: 'Adaptive Learning',      desc: 'AI analyses your performance and tailors content to your learning pace and knowledge gaps.' },
  { icon: '🔬', title: 'Diagnostic Assessment',  desc: 'Start with a smart diagnostic quiz to pinpoint exactly where you stand in any subject.' },
  { icon: '📚', title: 'Personalised Plans',     desc: 'Receive a custom study roadmap built around your goals, weak areas, and available time.' },
  { icon: '🤖', title: 'AI Tutor Chat',          desc: 'Ask anything, anytime. Get instant, context-aware explanations from your personal AI tutor.' },
  { icon: '📈', title: 'Progress Tracking',      desc: 'Visual dashboards show your improvement over time, keeping you motivated and on track.' },
  { icon: '🎯', title: 'Practice Quizzes',       desc: 'Spaced-repetition quizzes reinforce learning and prepare you for real assessments.' },
]

const HERO_STATS = [
  { num: '10K+', label: 'Active Learners' },
  { num: '50+',  label: 'Subjects' },
  { num: '95%',  label: 'Satisfaction Rate' },
  { num: '3×',   label: 'Faster Learning' },
]

export default function LandingPage() {
  return (
    <div className="landing">
      {/* ── Navbar ── */}
      <nav className="landing-nav">
        <div className="landing-nav-logo">
          <BookOpen size={22} />
          LearnAI
        </div>
        <div className="landing-nav-links">
          <Link to="/login"    className="btn btn-ghost btn-sm">Sign in</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get started free</Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-eyebrow">
          <Star size={13} /> AI-Powered Adaptive Learning Platform
        </div>

        <h1>Learn smarter, not harder</h1>

        <p>
          Our AI-powered platform adapts to your unique learning style, identifies
          knowledge gaps, and builds a personalised path to mastery — for every subject.
        </p>

        <div className="hero-cta">
          <Link to="/register" className="btn btn-primary btn-lg">
            Start learning free <ChevronRight size={16} />
          </Link>
          <Link to="/login" className="btn btn-outline btn-lg">
            Sign in
          </Link>
        </div>

        <div className="hero-stats">
          {HERO_STATS.map((s) => (
            <div key={s.label}>
              <div className="hero-stat-num">{s.num}</div>
              <div className="hero-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features">
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <span className="badge badge-primary">Platform Features</span>
        </div>
        <h2 style={{ textAlign: 'center' }}>Everything you need to excel</h2>

        <div className="features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="landing-cta-section">
        <h2>Ready to start your learning journey?</h2>
        <p>
          Join thousands of students who are already learning smarter with LearnAI.
        </p>
        <Link
          to="/register"
          className="btn btn-lg"
          style={{ background: 'white', color: 'var(--clr-primary)' }}
        >
          Create your free account <ChevronRight size={16} />
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer style={{ textAlign: 'center', padding: '24px 40px', borderTop: '1px solid var(--border)', fontSize: 13, color: 'var(--text-muted)' }}>
        © 2026 LearnAI · Adaptive Learning &amp; Assessment System
      </footer>
    </div>
  )
}
