function Header({ theme, onThemeToggle }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="#top" aria-label="Page Pulse home">
          <span className="brand__mark" aria-hidden="true">
            <span />
          </span>
          <span className="brand__text">
            <strong>Page Pulse</strong>
            <span>Website analysis</span>
          </span>
        </a>

        <div className="site-actions">
          <nav className="site-nav" aria-label="Primary">
            <a href="#analyze">Analyze</a>
            <a href="#results">Results</a>
          </nav>

          <button
            className="theme-toggle"
            type="button"
            onClick={onThemeToggle}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-pressed={theme === 'dark'}
          >
            <span className="theme-toggle__track" aria-hidden="true">
              <span className="theme-toggle__thumb" />
            </span>
            <span className="theme-toggle__icons" aria-hidden="true">
              <SunIcon />
              <MoonIcon />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2" />
      <path d="M12 19.5v2" />
      <path d="M4.5 12h2" />
      <path d="M17.5 12h2" />
      <path d="m5.6 5.6 1.4 1.4" />
      <path d="m16.99 16.99 1.41 1.41" />
      <path d="m5.6 18.4 1.4-1.4" />
      <path d="m16.99 7.01 1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

export default Header;
