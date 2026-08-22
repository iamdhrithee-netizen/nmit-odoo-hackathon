/* ============================================================
   LAYOUT — the shared dashboard shell used by EVERY page
   Structure:  [Sidebar] [ Header ]
                          [ page content (Outlet) ]
   Pages only render their own content; this component provides
   the sidebar + header around them automatically.
   ============================================================ */

import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { getUser } from '../data/demoAuth';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const user = getUser();

  // Close the mobile sidebar whenever the route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Derive a title/subtitle for the header from the current path
  const { title, subtitle } = headingFor(location.pathname);

  return (
    <div className="app-shell">
      <Sidebar
        userType={user?.userType || 'employee'}
        user={user}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main">
        <Header
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          user={user}
        />

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/* Maps each route to a friendly header title */
function headingFor(pathname) {
  const map = {
    '/employee/dashboard': ['Dashboard', "Here's what's happening with your work today."],
    '/employee/profile': ['My Profile', 'Your personal and job information.'],
    '/employee/attendance': ['Attendance', 'Your attendance for this month.'],
    '/employee/leave': ['Leave', 'Apply for leave and track your requests.'],
    '/employee/payroll': ['Payroll', 'Your salary details and payslip history.'],
    '/employee/documents': ['Documents', 'Your stored document references.'],
    '/admin/dashboard': ['Dashboard', "Here's your workforce overview."],
    '/admin/employees': ['Employees', 'Manage everyone in your organization.'],
    '/admin/attendance': ['Attendance', 'Company-wide attendance at a glance.'],
    '/admin/leave': ['Leave Requests', 'Review and action employee leave requests.'],
    '/admin/payroll': ['Payroll', 'Salaries across the organization.'],
  };
  const found = map[pathname];
  if (found) return { title: found[0], subtitle: found[1] };
  return { title: 'Dayflow', subtitle: 'Every workday, perfectly aligned.' };
}