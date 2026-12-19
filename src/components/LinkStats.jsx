import { useCallback, useEffect, useState } from 'react'
import { ApiError, getStats } from '../api.js'

function hourLabel(isoHour) {
  return new Date(isoHour).toLocaleTimeString([], { hour: 'numeric' })
}

export default function LinkStats({ token, link, onBack, onSessionExpired }) {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')
  const [unavailable, setUnavailable] = useState(false)   // analytics is not part of this deployment

  const load = useCallback(async () => {
    setError('')
    setUnavailable(false)
    try {
      setStats(await getStats(token, link.code))
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        onSessionExpired()
      } else if (e instanceof ApiError && e.status === 503) {
        setUnavailable(true)
      } else {
        setError(e.message)
      }
    }
  }, [token, link.code, onSessionExpired])

  useEffect(() => {
    load()
  }, [load])

  const busiestHour = stats ? Math.max(1, ...stats.clicksPerHour.map((hour) => hour.clicks)) : 1
  const topReferrerClicks = stats?.topReferrers[0]?.clicks ?? 1

  return (
    <section>
      <button className="link-button" onClick={onBack}>← Your links</button>
      <h1 className="headline headline-small stats-title">{link.shortUrl}</h1>
      <p className="hint stats-original">{link.longUrl}</p>

      {unavailable && (
        <p className="hint" role="status">
          Click statistics are not available in this deployment. The analytics service
          (Kafka and a stats database) runs locally and is not deployed here.
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}{' '}
          <button className="link-button" onClick={load}>Try again</button>
        </p>
      )}
      {!stats && !error && !unavailable && <p className="hint">Loading stats…</p>}

      {stats && (
        <>
          <div className="stats-total">
            <span className="stats-number">{stats.totalClicks.toLocaleString()}</span>
            <span className="stats-label">{stats.totalClicks === 1 ? 'click' : 'clicks'} in total</span>
          </div>

          <h2 className="stats-heading">Last 24 hours</h2>
          <div className="chart" role="img" aria-label="Clicks per hour over the last 24 hours">
            {stats.clicksPerHour.map((hour) => (
              <div
                className="chart-bar"
                key={hour.hour}
                title={`${hourLabel(hour.hour)}: ${hour.clicks} ${hour.clicks === 1 ? 'click' : 'clicks'}`}
              >
                <div className="chart-fill" style={{ height: `${(hour.clicks / busiestHour) * 100}%` }} />
              </div>
            ))}
          </div>
          <div className="chart-axis">
            <span>{hourLabel(stats.clicksPerHour[0].hour)}</span>
            <span>now</span>
          </div>

          <h2 className="stats-heading">Where clicks came from</h2>
          {stats.topReferrers.length === 0 ? (
            <p className="hint">No clicks yet. Share the link and they will show up here.</p>
          ) : (
            <ul className="referrers">
              {stats.topReferrers.map((referrer) => (
                <li className="referrer" key={referrer.referrer}>
                  <span className="referrer-name">{referrer.referrer}</span>
                  <span className="referrer-bar">
                    <span style={{ width: `${(referrer.clicks / topReferrerClicks) * 100}%` }} />
                  </span>
                  <span className="referrer-count">{referrer.clicks}</span>
                </li>
              ))}
            </ul>
          )}
          <button className="link-button" onClick={load}>Refresh</button>
        </>
      )}
    </section>
  )
}
