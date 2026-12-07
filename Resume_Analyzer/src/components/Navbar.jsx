import { useState } from 'react';
import { LogoIcon, MenuIcon, CloseIcon, SparklesIcon } from './Icons';

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'Resume Analyzer', href: '#analyzer' },
  { label: 'Cover Letter', href: '#cover-letter' },
];

export default function Navbar({ hasResult }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#home" className="brand" aria-label="ResumeAI Home">
          <span className="brand-badge">
            <LogoIcon size={18} />
          </span>
          <span className="brand-name">ResumeAI</span>
        </a>

        <nav className="nav-links" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">
              {item.label}
              {item.href === '#cover-letter' && hasResult && (
                <span className="nav-dot" title="Generated cover letter ready" />
              )}
            </a>
          ))}
        </nav>

        <div className="navbar-actions">
          <a href="#analyzer" className="nav-cta">
            <SparklesIcon size={14} />
            <span>Analyze Resume</span>
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <nav className="mobile-nav-links" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="mobile-nav-link"
                onClick={handleLinkClick}
              >
                {item.label}
              </a>
            ))}
            <a href="#analyzer" className="mobile-nav-cta" onClick={handleLinkClick}>
              <SparklesIcon size={15} />
              <span>Analyze Resume</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}

