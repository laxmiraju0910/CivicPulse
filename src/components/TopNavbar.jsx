// TopNavbar component renders the top bar with a mobile menu toggle,
// the active page title, and the City Coordinator profile section.

import { COORDINATOR_PROFILE, getInitials } from '../config/appConfig';

export default function TopNavbar({ title, subtitle, onOpenMenu }) {
  const initials = getInitials(COORDINATOR_PROFILE.name);

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        {/* Hamburger menu button (shown only on mobile/tablet via CSS) */}
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="navbar-title-group">
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>

      {/* City Coordinator Profile Section (configured in src/config/appConfig.js) */}
      <div
        className="navbar-profile"
        title={`${COORDINATOR_PROFILE.name} — ${COORDINATOR_PROFILE.role}`}
      >
        <div className="profile-info">
          <span className="profile-name">{COORDINATOR_PROFILE.name}</span>
          <span className="profile-role">{COORDINATOR_PROFILE.role}</span>
        </div>
        <div
          className="profile-avatar"
          role="img"
          aria-label={`${COORDINATOR_PROFILE.name}, ${COORDINATOR_PROFILE.role}`}
        >
          {initials}
        </div>
      </div>
    </header>
  );
}
