const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

async function request(path, options = {}) {
  const token = localStorage.getItem('dayflow_access_token');
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (Array.isArray(body.detail)) {
        message = body.detail.map((item) => item.msg || 'Invalid value').join('. ');
      } else if (typeof body.detail === 'string') {
        message = body.detail;
      }
    } catch {
      // Keep the HTTP status when the response is not JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  login: (email, password) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  signup: (email, password, role, profile = {}) => request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password, role, ...profile }),
  }),
  myProfile: () => request('/api/employees/me'),
  updateMyProfile: (updates) => request('/api/employees/me', {
    method: 'PATCH',
    body: JSON.stringify(updates),
  }),
  myAttendance: () => request('/api/attendance/me'),
  todayAttendance: () => request('/api/attendance/me/today'),
  checkIn: () => request('/api/attendance/check-in', { method: 'POST' }),
  checkOut: () => request('/api/attendance/check-out', { method: 'POST' }),
  allAttendance: () => request('/api/attendance'),
  myLeave: () => request('/api/leave/me'),
  submitLeave: (leave) => request('/api/leave', {
    method: 'POST',
    body: JSON.stringify(leave),
  }),
  allLeave: () => request('/api/leave'),
  approveLeave: (id, comment) => request(`/api/leave/${id}/approve`, {
    method: 'PATCH',
    body: JSON.stringify(comment ? { admin_comment: comment } : {}),
  }),
  rejectLeave: (id, comment) => request(`/api/leave/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ admin_comment: comment }),
  }),
  myPayroll: () => request('/api/payroll/me'),
  myPayrollHistory: () => request('/api/payroll/me/history'),
  allPayroll: () => request('/api/payroll'),
  updatePayroll: (employeeId, values) => request(`/api/payroll/${employeeId}`, {
    method: 'PATCH',
    body: JSON.stringify(values),
  }),
  allEmployees: () => request('/api/employees'),
  deleteEmployee: (id) => request(`/api/employees/${id}`, { method: 'DELETE' }),
  leaveBalance: () => request('/api/leave/me/balance'),
  createEmployee: (employee) => request('/api/employees', {
    method: 'POST',
    body: JSON.stringify(employee),
  }),
  myDocuments: () => request('/api/documents/me'),
  uploadDocumentReference: (document) => request('/api/documents/me', {
    method: 'POST',
    body: JSON.stringify(document),
  }),
  allDocuments: () => request('/api/documents'),
  employeeDashboard: () => request('/api/dashboard/employee'),
  adminDashboard: () => request('/api/dashboard/admin'),
};
