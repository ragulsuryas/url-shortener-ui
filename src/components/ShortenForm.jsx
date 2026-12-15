import { useState } from 'react'
import { shorten } from '../api.js'
import ResultCard from './ResultCard.jsx'

const DAY_MS = 24 * 60 * 60 * 1000

// "default" sends no expiry: 30 days without an account, never with one
const EXPIRY_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: '1', label: '1 day' },
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
]

function expiryDate(choice) {
  if (choice === 'default') return undefined
  return new Date(Date.now() + Number(choice) * DAY_MS).toISOString()
}

function describeError(error) {
  if (error.status === 429 && error.retryAfterSeconds) {
    const minutes = Math.ceil(error.retryAfterSeconds / 60)
    return `You are going too fast. Try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`
  }
  return error.message
}

export default function ShortenForm({ token, onNavigate }) {
  const [url, setUrl] = useState('')
  const [expiry, setExpiry] = useState('default')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [link, setLink] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!url.trim()) {
      setError('Paste a link first.')
      return
    }

    setLoading(true)
    try {
      setLink(await shorten(url.trim(), expiryDate(expiry), token))
    } catch (e) {
      setError(describeError(e))
    } finally {
      setLoading(false)
    }
  }

  function reset() {
    setLink(null)
    setUrl('')
    setExpiry('default')
  }

  return (
    <>
      <h1 className="headline">
        Make long links <em>short</em>.
      </h1>
      <p className="lead">Paste a link, get a short one. No sign-up needed.</p>

      {link ? (
        <ResultCard link={link} onReset={reset} />
      ) : (
        <form className="form" onSubmit={handleSubmit} noValidate>
          <label className="visually-hidden" htmlFor="url">Link to shorten</label>
          <div className="input-row">
            <input
              id="url"
              className="input"
              type="url"
              inputMode="url"
              placeholder="https://example.com/a/very/long/link"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              autoFocus
              autoComplete="off"
              spellCheck={false}
            />
            <button className="button button-large" type="submit" disabled={loading}>
              {loading ? 'Shortening…' : 'Shorten'}
            </button>
          </div>

          <div className="options">
            <label htmlFor="expiry">Expires</label>
            <select
              id="expiry"
              className="select"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
            >
              {EXPIRY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>

          {error && <p className="error" role="alert">{error}</p>}

          {!token && (
            <p className="hint">
              Links made without an account expire after 30 days.{' '}
              <button type="button" className="link-button" onClick={() => onNavigate('register')}>
                Create an account
              </button>{' '}
              to keep them as long as you like.
            </p>
          )}
        </form>
      )}
    </>
  )
}
