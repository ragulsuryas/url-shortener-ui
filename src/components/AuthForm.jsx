import { useState } from 'react'
import { login, register } from '../api.js'

export default function AuthForm({ mode, onNavigate, onSignedIn }) {
  const isRegister = mode === 'register'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (isRegister) {
        await register(email, password)
      }
      const { accessToken } = await login(email, password)
      onSignedIn(accessToken, email.trim().toLowerCase())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth">
      <h1 className="headline headline-small">
        {isRegister ? 'Create your account' : 'Welcome back'}
      </h1>
      <p className="lead">
        {isRegister
          ? 'Keep your links for as long as you like.'
          : 'Sign in to keep your links as long as you like.'}
      </p>

      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Email</span>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            autoFocus
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={isRegister ? 8 : undefined}
            required
          />
          {isRegister && <small className="hint">At least 8 characters.</small>}
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <button className="button button-large button-block" type="submit" disabled={loading}>
          {loading ? 'One moment…' : isRegister ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="hint auth-switch">
        {isRegister ? 'Already have an account?' : 'New here?'}{' '}
        <button className="link-button" onClick={() => onNavigate(isRegister ? 'login' : 'register')}>
          {isRegister ? 'Sign in' : 'Create an account'}
        </button>
      </p>
    </div>
  )
}
