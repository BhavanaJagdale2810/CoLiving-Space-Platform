
import { useState } from 'react'
import API_BASE_URL from './config/api';
import { Link, useNavigate } from 'react-router-dom'
import './Auth.css'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError(false)
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      if (!data.token || !data.user || !['tenant', 'owner'].includes(data.user.role)) {
        throw new Error('Invalid login response. Please try again.')
      }

      localStorage.setItem('userToken', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      navigate(
        data.user.role === 'owner'
          ? '/owner-dashboard'
          : '/tenant-dashboard',
        { replace: true }
      )
    } catch (err) {
      setError(true)
      setMessage(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Please check the backend.'
          : err.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-brand">
        ⌂ Co<span>Living</span>
      </Link>

      <section className="auth-card">
        <div className="auth-symbol">⌂</div>

        <h1>Welcome back!</h1>

        <p className="auth-subtitle">
          Sign in to continue your co-living journey.
        </p>

        {message && (
          <div
            role="alert"
            style={{
              padding: '12px',
              marginBottom: '16px',
              borderRadius: '8px',
              background: error ? '#fff0f0' : '#eaf8ee',
              color: error ? '#b42318' : '#18743a'
            }}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>

          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">Password</label>

          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in →'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create account</Link>
        </p>

        <Link className="back-home" to="/">
          ← Back to home
        </Link>
      </section>
    </main>
  )
}

export default Login
