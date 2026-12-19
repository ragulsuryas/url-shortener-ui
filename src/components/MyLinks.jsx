import { useCallback, useEffect, useState } from 'react'
import { ApiError, deleteLink, listLinks } from '../api.js'
import LinkStats from './LinkStats.jsx'

// Click statistics need analytics-service, which is not deployed. Set VITE_STATS_ENABLED=true to show them (local use)
const STATS_ENABLED = import.meta.env.VITE_STATS_ENABLED === 'true'

const PAGE_SIZE = 10

function describeExpiry(expiresAt) {
  if (!expiresAt) return 'Never expires'
  return `Expires ${new Date(expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`
}

export default function MyLinks({ token, onSessionExpired, onNavigate }) {
  const [page, setPage] = useState(0)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(null) // code of the link waiting for a second click
  const [copied, setCopied] = useState(null)
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState(null) // the link whose stats are open

  const load = useCallback(async () => {
    try {
      setData(await listLinks(token, page, PAGE_SIZE))
      setError('')
    } catch (e) {
      handleError(e)
    }
  }, [token, page])

  useEffect(() => {
    load()
  }, [load])

  // An expired or invalid sign-in sends the user back to signed-out
  function handleError(e) {
    if (e instanceof ApiError && e.status === 401) {
      onSessionExpired()
      return
    }
    setError(e.message)
  }

  async function copy(link) {
    await navigator.clipboard.writeText(link.shortUrl)
    setCopied(link.code)
    setTimeout(() => setCopied(null), 1800)
  }

  async function remove(link) {
    try {
      await deleteLink(token, link.code)
      setConfirming(null)
      setNotice('Deleted. It can keep working for a few minutes while caches clear.')
      // If that was the last link on this page, go back one page
      if (data.items.length === 1 && page > 0) setPage(page - 1)
      else await load()
    } catch (e) {
      setConfirming(null)
      handleError(e)
    }
  }

  if (selected) {
    return (
      <LinkStats
        token={token}
        link={selected}
        onBack={() => setSelected(null)}
        onSessionExpired={onSessionExpired}
      />
    )
  }

  if (!data && !error) return <p className="hint">Loading your links…</p>

  const totalPages = data ? Math.max(1, Math.ceil(data.totalItems / PAGE_SIZE)) : 1

  return (
    <section>
      <h1 className="headline headline-small">Your links</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="hint notice">{notice}</p>}

      {data && data.items.length === 0 && (
        <p className="lead">
          You have no links yet.{' '}
          <button className="link-button" onClick={() => onNavigate('home')}>Shorten one</button>
        </p>
      )}

      {data && data.items.length > 0 && (
        <ul className="links">
          {data.items.map((link) => (
            <li className="links-row" key={link.code}>
              <div className="links-info">
                <a className="links-short" href={link.shortUrl} target="_blank" rel="noreferrer">
                  {link.shortUrl}
                </a>
                <span className="links-original">{link.longUrl}</span>
                <span className="links-meta">{describeExpiry(link.expiresAt)}</span>
              </div>
              <div className="links-actions">
                {STATS_ENABLED && <button className="link-button" onClick={() => setSelected(link)}>Stats</button>}
                <button className="link-button" onClick={() => copy(link)}>
                  {copied === link.code ? 'Copied' : 'Copy'}
                </button>
                {confirming === link.code ? (
                  <>
                    <button className="link-button danger" onClick={() => remove(link)}>Yes, delete</button>
                    <button className="link-button" onClick={() => setConfirming(null)}>Cancel</button>
                  </>
                ) : (
                  <button className="link-button danger" onClick={() => setConfirming(link.code)}>Delete</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {data && totalPages > 1 && (
        <div className="pager">
          <button className="link-button" disabled={page === 0} onClick={() => setPage(page - 1)}>Newer</button>
          <span className="hint">Page {page + 1} of {totalPages}</span>
          <button className="link-button" disabled={page + 1 >= totalPages} onClick={() => setPage(page + 1)}>Older</button>
        </div>
      )}
    </section>
  )
}
