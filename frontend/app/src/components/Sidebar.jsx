/* ============================================================
   SIDEBAR — role-aware navigation (Employee vs Admin)
   - Employee sees: Overview, My Profile, Attendance, Leave, Payroll
   - Admin sees:    Overview, Employees, Attendance, Leave Requests,
                    Payroll (with a pending-count badge)
   On mobile it slides in/out (controlled by Layout).
   ============================================================ */

import { NavLink } from 'react-router-dom';
import {
  DashboardIcon,
  UserIcon,
  CalendarIcon,
  PlaneIcon,
  WalletIcon,
  UsersIcon,
  FileTextIcon,
} from './Icons';
import Avatar from './Avatar';
import { pendingLeaveCount } from '../data/mockData';

const EMPLOYEE_LINKS = [
  { to: '/employee/dashboard', label: 'Overview', icon: DashboardIcon },
  { to: '/employee/profile', label: 'My Profile', icon: UserIcon },
  { to: '/employee/attendance', label: 'Attendance', icon: CalendarIcon },
  { to: '/employee/leave', label: 'Leave', icon: PlaneIcon },
  { to: '/employee/payroll', label: 'Payroll', icon: WalletIcon },
  { to: '/employee/documents', label: 'Documents', icon: FileTextIcon },
];

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Overview', icon: DashboardIcon },
  { to: '/admin/employees', label: 'Employees', icon: UsersIcon },
  { to: '/admin/attendance', label: 'Attendance', icon: CalendarIcon },
  { to: '/admin/leave', label: 'Leave Requests', icon: PlaneIcon, badge: pendingLeaveCount },
  { to: '/admin/payroll', label: 'Payroll', icon: WalletIcon },
];

export default function Sidebar({ userType = 'employee', user, open, onClose }) {
  const links = userType === 'admin' ? ADMIN_LINKS : EMPLOYEE_LINKS;

  return (
    <>
      {/* Dark backdrop shown on mobile when the sidebar is open */}
      <div
        className={`sidebar-overlay${open ? ' show' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar${open ? ' open' : ''}`} aria-label="Main navigation">
        {/* Brand */}
        <div className="brand">
          <span className="brand-mark">D</span>
          <span className="brand-name">Dayflow</span>
        </div>

        {/* Nav links */}
        <nav>
          <p className="nav-group-label">Menu</p>
          <ul className="nav-list">
            {links.map(({ to, label, icon: IconCmp, badge }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                  onClick={onClose}
                >
                  <IconCmp size={17} />
                  <span>{label}</span>
                  {badge > 0 && <span className="nav-count">{badge}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Footer with signed-in user */}
        <div className="sidebar-foot">
          {user && (
            <div className="sidebar-user">
              <Avatar name={user.name} size="sm" />
              <div>
                <p className="sidebar-user-name">{user.name}</p>
                <p className="sidebar-user-role">{user.role}</p>
              </div>
            </div>
          )}
          <p className="sidebar-tagline">Every workday, perfectly aligned.</p>
        </div>
      </aside>
    </>
  );
}