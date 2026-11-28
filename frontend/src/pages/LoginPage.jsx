import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { BookOpen, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { authApi } from '../api/auth'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [form, setForm]       = useState({ email: '', password: '' })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  function validate() {
    const e = {}
    if (!form.email.trim())      e.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password)          e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const res = await authApi.login(form)
      const { user, token } = res.data
      login(user, token)
      toast.success(`Welcome back, ${user.name}!`)
      navigate(from, { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.'
      toast.error(msg)
      if (err.response?.status === 401) {
        setErrors({ password: 'Incorrect email or password' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-layout">
      {/* Left panel */}
      <div className="auth-left">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <BookOpen size={28} color="white" />
            <span style={{ fontSize: 22, fontWeight: 800, color: 'white' }}>LearnAI</span>
          </div>
          <h2>Welcome back, learner!</h2>
          <p style={{ marginTop: 12 }}>
            Sign in to continue your personalised learning journey and pick up right where you left off.
          </p>
        </div>

        <div className="auth-left-features">
          {[
            { icon: '🧠', text: 'AI-powered adaptive content' },
            { icon: '📊', text: 'Real-time progress insights' },
            { icon: '🤖', text: 'AI Tutor available 24/7' },
            { icon: '🏆', text: 'Earn milestones and badges' },
          ].map((f) => (
            <div key={f.text} className="auth-left-feature">
              <div className="auth-left-feature-icon">{f.icon}</div>
              <span className="auth-left-feature-text">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="auth-right">
        <div className="auth-box">
          <div className="auth-logo">
            <BookOpen size={24} /> LearnAI
          </div>

          <h1 className="auth-title">Sign in</h1>
          <p className="auth-subtitle">Enter your credentials to access your account</p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email address</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="email"
                  type="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-icon-wrap" style={{ position: 'relative' }}>
                <Lock size={16} className="input-icon" />
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full btn-lg ${loading ? 'btn-loading' : ''}`}
              disabled={loading}
            >
              {loading ? '' : 'Sign in'}
            </button>
          </form>

          <div className="divider-text" style={{ margin: '24px 0' }}>or</div>

          <div className="auth-link">
            Don&apos;t have an account?{' '}
            <Link to="/register">Create one free</Link>
          </div>

          {/* Backend status notice */}
          <div className="api-banner" style={{ marginTop: 24 }}>
            ⚠️ Backend not connected — login will fail until Flask API is running.
          </div>
        </div>
      </div>
    </div>
  )
}
