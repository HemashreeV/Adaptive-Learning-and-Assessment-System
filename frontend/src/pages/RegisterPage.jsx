import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, User, Mail, Lock, Eye, EyeOff, GraduationCap } from 'lucide-react'
import toast from 'react-hot-toast'
import { authApi } from '../api/auth'
import { useAuth } from '../context/AuthContext'

const ROLES = [
  { value: 'student', label: '🎓 Student', desc: 'I want to learn' },
  { value: 'teacher', label: '👨‍🏫 Teacher', desc: 'I want to teach' },
]

export default function RegisterPage() {
  const navigate     = useNavigate()
  const { login }    = useAuth()

  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', role: 'student',
  })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [showPwd, setShowPwd] = useState(false)

  function validate() {
    const e = {}
    if (!form.name.trim())         e.name    = 'Full name is required'
    if (!form.email.trim())        e.email   = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password)            e.password = 'Password is required'
    else if (form.password.length < 8) e.password = 'Must be at least 8 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      const payload = { name: form.name, email: form.email, password: form.password, role: form.role }
      const res = await authApi.register(payload)
      const { user, token } = res.data
      login(user, token)
      toast.success('Account created! Welcome to LearnAI 🎉')
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.'
      toast.error(msg)
      if (err.response?.status === 409) {
        setErrors({ email: 'An account with this email already exists' })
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
          <h2>Start your learning journey today</h2>
          <p style={{ marginTop: 12 }}>
            Create your free account and get a personalised learning experience powered by AI.
          </p>
        </div>

        <div className="auth-left-features">
          {[
            { icon: '✅', text: 'Free to get started' },
            { icon: '🎯', text: 'Personalised to your level' },
            { icon: '📱', text: 'Learn on any device' },
            { icon: '🔒', text: 'Your data stays private' },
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

          <h1 className="auth-title">Create account</h1>
          <p className="auth-subtitle">Join thousands of learners today — it&apos;s free</p>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Role selection */}
            <div className="form-group">
              <label className="form-label">I am a…</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setForm({ ...form, role: r.value })}
                    style={{
                      padding: '12px', borderRadius: 'var(--radius-sm)',
                      border: `2px solid ${form.role === r.value ? 'var(--clr-primary)' : 'var(--border)'}`,
                      background: form.role === r.value ? 'var(--clr-primary-50)' : 'var(--bg-card)',
                      cursor: 'pointer', textAlign: 'left', transition: 'all var(--ease)',
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{r.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Full name */}
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full name</label>
              <div className="input-icon-wrap">
                <User size={16} className="input-icon" />
                <input
                  id="name"
                  type="text"
                  className={`form-input ${errors.name ? 'error' : ''}`}
                  placeholder="Hema Shree"
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            {/* Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email address</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input
                  id="reg-email"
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="pwd">Password</label>
                <div className="input-icon-wrap" style={{ position: 'relative' }}>
                  <Lock size={16} className="input-icon" />
                  <input
                    id="pwd"
                    type={showPwd ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'error' : ''}`}
                    placeholder="Min 8 chars"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    style={{ paddingRight: 40 }}
                  />
                  <button type="button" onClick={() => setShowPwd((v) => !v)}
                    style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cpwd">Confirm</label>
                <div className="input-icon-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="cpwd"
                    type={showPwd ? 'text' : 'password'}
                    className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                    placeholder="Repeat password"
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  />
                </div>
                {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
              </div>
            </div>

            <button
              type="submit"
              className={`btn btn-primary btn-full btn-lg ${loading ? 'btn-loading' : ''}`}
              disabled={loading}
            >
              {loading ? '' : 'Create account'}
            </button>
          </form>

          <div style={{ margin: '20px 0' }} className="divider-text">or</div>

          <div className="auth-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>

          <div className="api-banner" style={{ marginTop: 20 }}>
            ⚠️ Backend not connected — registration requires Flask API.
          </div>
        </div>
      </div>
    </div>
  )
}
