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

import { api } from './api';

const STORAGE_KEY = 'dayflow_demo_user';

/**
 * Sign in through FastAPI and store the access token/user for the dashboard.
 */
export async function signIn(email, password) {
  const result = await api.login(email, password);
  const user = {
    ...result.user,
    name: result.user.email,
    userType: result.user.role === 'EMPLOYEE' ? 'employee' : 'admin',
  };
  localStorage.setItem('dayflow_access_token', result.access_token);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}

/** Fake "sign out" — clears the stored user */
export function signOut() {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem('dayflow_access_token');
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