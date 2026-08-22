/* ============================================================
   HEADER — top navigation bar
   Contains: hamburger (mobile), page title, search, date,
   notifications, user profile chip, and the Logout button.
   ============================================================ */

import { useNavigate } from 'react-router-dom';
import { MenuIcon, SearchIcon, BellIcon, LogoutIcon } from './Icons';
import Avatar from './Avatar';
import { signOut } from '../data/demoAuth';

export default function Header({ title, subtitle, onMenuClick, user }) {
  const navigate = useNavigate();

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  function handleLogout() {
    signOut();
    navigate('/login');
  }

  return (
    <header className="header">
      {/* Hamburger — only visible on mobile */}
      <button className="hamburger" onClick={onMenuClick} aria-label="Open menu">
        <MenuIcon size={19} />
      </button>

      {/* Page title */}
      <div className="header-heading">
        <h1 className="header-title">{title}</h1>
        {subtitle && <p className="header-sub">{subtitle}</p>}
      </div>

      {/* Search */}
      <div className="header-search">
        <SearchIcon size={15} />
        <input type="search" placeholder="Search…" aria-label="Search" />
      </div>

      {/* Right side actions */}
      <div className="header-actions">
        <span className="date-chip">
          <CalendarGlyph /> {today}
        </span>

        <button className="icon-btn" aria-label="Notifications">
          <BellIcon size={17} />
          <span className="notif-dot" />
        </button>

        {user && (
          <div className="user-chip">
            <Avatar name={user.name} size="sm" />
            <div>
              <p className="user-chip-name">{user.name}</p>
              <p className="user-chip-role">{user.role}</p>
            </div>
          </div>
        )}

        <button className="logout-btn" onClick={handleLogout}>
          <LogoutIcon size={16} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

/* Tiny calendar glyph for the date chip */
function CalendarGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
    </svg>
  );
}