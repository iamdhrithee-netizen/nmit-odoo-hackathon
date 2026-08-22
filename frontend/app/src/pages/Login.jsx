/* ============================================================
   LOGIN PAGE — demo authentication (NO backend)
   - Pick a role (Employee or HR/Admin), enter any valid-looking
     email/password, and you're signed in to that demo view.
   - When the real backend exists, replace handleSignIn with an
     API call inside data/demoAuth.js.
   ============================================================ */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { signIn } from '../data/demoAuth';

export default function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState('employee');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    // --- simple client-side validation ---
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const user = await signIn(email, password);
      navigate(user.userType === 'admin' ? '/admin/dashboard' : '/employee/dashboard');
    } catch (error) {
      setErrors({ form: error.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      {/* Brand */}
      <div className="auth-brand">
        <span className="brand-mark">D</span>
        <span className="auth-brand-name">Dayflow</span>
        <span className="auth-tagline">Every workday, perfectly aligned.</span>
      </div>

      <div className="auth-card">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Sign in to your Dayflow account.</p>

        {/* Demo role selector */}
        <div className="segmented" role="tablist" aria-label="Choose demo role">
          <button
            type="button"
            className={`seg-btn${role === 'employee' ? ' active' : ''}`}
            onClick={() => setRole('employee')}
          >
            Employee
          </button>
          <button
            type="button"
            className={`seg-btn${role === 'admin' ? ' active' : ''}`}
            onClick={() => setRole('admin')}
          >
            HR / Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              className={`input${errors.email ? ' invalid' : ''}`}
              placeholder="you@dayflow.io"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className={`input${errors.password ? ' invalid' : ''}`}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
            {errors.password && <p className="error-text">{errors.password}</p>}
          </div>

          <div className="auth-links">
            <label className="check-row">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <a href="#forgot" onClick={(e) => e.preventDefault()}>
              Forgot password?
            </a>
          </div>

          <Button type="submit" variant="primary" size="lg" block>
            {submitting ? 'Signing in…' : `Sign In as ${role === 'admin' ? 'HR / Admin' : 'Employee'}`}
          </Button>
          {errors.form && <p className="error-text">{errors.form}</p>}
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/signup">Create one</Link>
        </p>

        <div className="demo-hint">Demo account: maya.employee@example.com / DemoPass123!</div>
      </div>
    </div>
  );
}