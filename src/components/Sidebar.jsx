// Sidebar component displays the CivicPulse brand logo and main navigation links.
// Props received from App.jsx:
// - activePage: string representing the currently selected page
// - onSelectPage: function to update the selected page in App state
// - isOpen: boolean controlling whether the sidebar is visible on mobile screens
// - onClose: function to close the mobile sidebar drawer

import { useEffect } from 'react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'report', label: 'Report Issue' },
  { id: 'issues', label: 'All Issues' },
  { id: 'map', label: 'Map View' },
  { id: 'analytics', label: 'Admin Analytics' },
];

// Helper function that returns a simple SVG icon for each navigation link
function NavIcon({ id }) {
  switch (id) {
    case 'dashboard':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case 'report':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      );
    case 'issues':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <circle cx="4" cy="6" r="1" fill="currentColor" />
          <circle cx="4" cy="12" r="1" fill="currentColor" />
          <circle cx="4" cy="18" r="1" fill="currentColor" />
        </svg>
      );
    case 'map':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
          <circle cx="12" cy="11" r="2.2" />
        </svg>
      );
    case 'analytics':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    default:
      return null;
  }
}

export default function Sidebar({ activePage, onSelectPage, isOpen, onClose }) {
  // Close the mobile navigation drawer when pressing Escape
  useEffect(() => {
    if (!isOpen) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  function handleNavClick(pageId) {
    onSelectPage(pageId);
    // Automatically close the drawer on mobile after selecting a link
    onClose();
  }

  return (
    <>
      {/* Dark backdrop shown behind the sidebar on mobile screens when open */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`} aria-label="Primary Navigation">
        {/* Brand Logo Header */}
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-logo" aria-hidden="true">
              {/* Simple pulse waveform inside a blue rounded badge */}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path
                  d="M3 12h4l2.5-6 4 12 2.5-6H21"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <span className="brand-name">CivicPulse</span>
              <span className="brand-subtitle">Smart City Desk</span>
            </div>
          </div>

          {/* Close button visible only on smaller screens */}
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            ✕
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          <p className="nav-section-label">Menu</p>
          <ul className="nav-list">
            {/* Use .map() to render one button per item. The key prop helps React track each element. */}
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`nav-link ${isActive ? 'nav-link-active' : ''}`}
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="nav-icon">
                      <NavIcon id={item.id} />
                    </span>
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom city status footer inside sidebar */}
        <div className="sidebar-footer">
          <div className="city-status-card">
            <span className="status-dot" aria-hidden="true" />
            <div>
              <p className="city-status-title">Metro Operations</p>
              <p className="city-status-text">All city sectors active</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
