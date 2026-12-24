import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { user, login } = useAuth()
  const [form, setForm] = useState({ username: 'admin', password: 'admin123' })
  const [submitting, setSubmitting] = useState(false)
  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    try { await login(form.username, form.password) } finally { setSubmitting(false) }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="login-logo">E</div>
        <span>Education Management System</span>
        <h1>Manage your institution with clarity.</h1>
        <p>Admissions, academics, exams, fees, attendance and accounts — all in one connected workspace.</p>
        <div className="login-points"><b>✓</b> Live backend data <b>✓</b> Role-based access <b>✓</b> Secure JWT login</div>
      </section>
      <section className="login-form-area">
        <form className="login-card" onSubmit={submit}>
          <span className="eyebrow">Welcome back</span>
          <h2>Sign in to Markajul Uloom Al Islamia Dhaka</h2>
          <p>Use your backend account credentials.</p>
          <label>Username or email<input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
          <button className="primary-button" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</button>
          <small className="demo-note">Demo account is prefilled: admin / admin123</small>
        </form>
      </section>
    </main>
  )
}
