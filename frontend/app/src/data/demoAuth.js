/* ============================================================
   DAYFLOW — DEMO AUTH (frontend only, NO backend)
   ------------------------------------------------------------
   Simulates login/logout using localStorage so the demo feels
   real. When the backend is ready:
     1. Replace signIn() with a POST to /api/login
     2. Replace signOut() with a POST to /api/logout
     3. Replace getUser() with a GET /api/me call
   Nothing else in the app needs to change.
   ============================================================ */

import { currentEmployee, hrUser } from './mockData';

const STORAGE_KEY = 'dayflow_demo_user';

/**
 * Fake "sign in".
 * role: 'employee' | 'admin'
 * Returns the user object that pages will read.
 */
export function signIn(role) {
  const user =
    role === 'admin'
      ? { ...hrUser, userType: 'admin' }
      : {
          name: `${currentEmployee.firstName} ${currentEmployee.lastName}`,
          role: currentEmployee.jobTitle,
          email: currentEmployee.email,
          employeeId: currentEmployee.employeeId,
          userType: 'employee',
        };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}

/** Fake "sign out" — clears the stored user */
export function signOut() {
  localStorage.removeItem(STORAGE_KEY);
}

/** Returns the stored user, or null if not signed in */
export function getUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}