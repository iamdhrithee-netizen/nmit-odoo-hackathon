/* ============================================================
   DAYFLOW — ROUTES (App.jsx)
   ------------------------------------------------------------
   /                → redirects to /login
   /login, /signup  → public auth pages
   /employee/*      → protected, employee-only pages
   /admin/*         → protected, HR/admin-only pages
   Anything else    → back to /
   ============================================================ */

import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './App.css';

import Layout from './components/Layout';
import Login from './pages/Login';
import Signup from './pages/Signup';

import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeProfile from './pages/employee/EmployeeProfile';
import EmployeeAttendance from './pages/employee/EmployeeAttendance';
import EmployeeLeave from './pages/employee/EmployeeLeave';
import EmployeePayroll from './pages/employee/EmployeePayroll';
import EmployeeDocuments from './pages/employee/EmployeeDocuments';

import AdminDashboard from './pages/admin/AdminDashboard';
import Employees from './pages/admin/Employees';
import AdminAttendance from './pages/admin/AdminAttendance';
import LeaveRequests from './pages/admin/LeaveRequests';
import AdminPayroll from './pages/admin/AdminPayroll';

import { getUser } from './data/demoAuth';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected — Layout provides sidebar + header around every page */}
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        {/* Employee routes */}
        <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
        <Route path="/employee/profile" element={<EmployeeProfile />} />
        <Route path="/employee/attendance" element={<EmployeeAttendance />} />
        <Route path="/employee/leave" element={<EmployeeLeave />} />
        <Route path="/employee/payroll" element={<EmployeePayroll />} />
        <Route path="/employee/documents" element={<EmployeeDocuments />} />

        {/* Admin / HR routes */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/employees" element={<Employees />} />
        <Route path="/admin/attendance" element={<AdminAttendance />} />
        <Route path="/admin/leave" element={<LeaveRequests />} />
        <Route path="/admin/payroll" element={<AdminPayroll />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/**
 * Blocks pages from users who are not signed in,
 * and stops employees from opening admin pages (and vice versa).
 * Demo version — replace with real token checks later.
 */
function RequireAuth({ children }) {
  const user = getUser();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const isAdminArea = location.pathname.startsWith('/admin');
  const isEmployeeArea = location.pathname.startsWith('/employee');

  if (isAdminArea && user.userType !== 'admin') {
    return <Navigate to="/employee/dashboard" replace />;
  }
  if (isEmployeeArea && user.userType !== 'employee') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}