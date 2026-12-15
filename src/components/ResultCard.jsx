import { useState } from 'react'

function describeExpiry(expiresAt) {
  if (!expiresAt) return 'Never expires'
  const date = new Date(expiresAt).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return `Expires ${date}`
}

export default function ResultCard({ link, onReset }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(link.shortUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section className="result" aria-live="polite">
      <p className="result-label">Your short link</p>
      <div className="result-row">
        <a className="result-url" href={link.shortUrl} target="_blank" rel="noreferrer">
          {link.shortUrl}
        </a>
        <button className="button" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className="result-meta">
        {describeExpiry(link.expiresAt)} · <span className="result-original">{link.longUrl}</span>
      </p>
      <button className="link-button" onClick={onReset}>Shorten another</button>
    </section>
  )
}
