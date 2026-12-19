import { useEffect, useState } from 'react'
import { setUnauthorizedHandler } from './api.js'
import Header from './components/Header.jsx'
import ShortenForm from './components/ShortenForm.jsx'
import AuthForm from './components/AuthForm.jsx'
import MyLinks from './components/MyLinks.jsx'

const STORAGE_KEY = 'brief.session'

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? null
  } catch {
    return null
  }
}

export default function App() {
  // view is "home", "login", "register" or "links"
  const [view, setView] = useState('home')
  const [session, setSession] = useState(loadSession)

  function signIn(token, email) {
    const next = { token, email }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setSession(next)
    setView('home')
  }

  function signOut() {
    localStorage.removeItem(STORAGE_KEY)
    setSession(null)
    setView('home')
  }

  // Any call that the server rejects for a bad token signs the user out
  useEffect(() => {
    setUnauthorizedHandler(signOut)
  }, [])

  return (
    <div className="page">
      <Header session={session} onNavigate={setView} onSignOut={signOut} />
      <main className="main">
        {view === 'home' && <ShortenForm token={session?.token} onNavigate={setView} />}
        {view === 'links' && session && (
          <MyLinks token={session.token} onSessionExpired={signOut} onNavigate={setView} />
        )}
        {(view === 'login' || view === 'register') && (
          <AuthForm key={view} mode={view} onNavigate={setView} onSignedIn={signIn} />
        )}
      </main>
      <footer className="footer">Brief · short links, kept simple.</footer>
    </div>
  )
}
