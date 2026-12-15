export default function Header({ session, onNavigate, onSignOut }) {
  return (
    <header className="header">
      <button className="brand" onClick={() => onNavigate('home')} aria-label="Brief, home">
        <span className="brand-mark" aria-hidden="true" />
        Brief
      </button>

      <nav className="nav">
        {session ? (
          <>
            <button className="link-button" onClick={() => onNavigate('links')}>My links</button>
            <span className="nav-email">{session.email}</span>
            <button className="link-button" onClick={onSignOut}>Sign out</button>
          </>
        ) : (
          <>
            <button className="link-button" onClick={() => onNavigate('login')}>Sign in</button>
            <button className="pill-button" onClick={() => onNavigate('register')}>Create account</button>
          </>
        )}
      </nav>
    </header>
  )
}
