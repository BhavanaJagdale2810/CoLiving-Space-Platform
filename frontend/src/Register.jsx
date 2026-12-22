
import { useState } from 'react'
import { Link } from 'react-router-dom'
import './Auth.css'
import API_BASE_URL from './config/api';

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('tenant')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    setMessage('')
    setError(false)

    if (name.trim().length < 2) {
      setError(true)
      setMessage('Name must contain at least 2 characters.')
      return
    }

    if (password.length < 8) {
      setError(true)
      setMessage('Password must be at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            role
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || 'Registration failed. Please try again.'
        )
      }

      setError(false)
      setMessage('Account created successfully! You can now log in.')

      setName('')
      setEmail('')
      setPassword('')
      setRole('tenant')

    } catch (err) {
      setError(true)

      setMessage(
        err.message === 'Failed to fetch'
          ? 'Cannot connect to server. Please check your backend.'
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

        <div className="auth-symbol">✦</div>

        <h1>Create your account</h1>

        <p className="auth-subtitle">
          Join a community that feels like home.
        </p>

        {message && (
          <div
            role="status"
            aria-live="polite"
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

          <label htmlFor="register-name">
            Full name
          </label>

          <input
            id="register-name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            minLength={2}
            maxLength={60}
            autoComplete="name"
            required
          />

          <label htmlFor="register-email">
            Email address
          </label>

          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">
            Password
          </label>

          <input
            id="register-password"
            type="password"
            placeholder="At least 8 characters"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            required
          />

          <label htmlFor="register-role">
            I want to
          </label>

          <select
            id="register-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="tenant">
              Find a room (Tenant)
            </option>

            <option value="owner">
              List my property (Owner)
            </option>
          </select>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Creating account...'
              : 'Create account →'}
          </button>

        </form>

        <p className="auth-switch">
          Already registered? <Link to="/login">Log in</Link>
        </p>

        <Link className="back-home" to="/">
          ← Back to home
        </Link>

      </section>
    </main>
  )
}

export default Register
