/* ============================================================
   SIGNUP PAGE — demo only (NO backend)
   Validates every field client-side, then shows a success
   message and returns the user to the Login page.
   ============================================================ */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { api } from '../data/api';

const initialForm = {
  firstName: '',
  lastName: '',
  employeeId: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  role: 'Employee',
};

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validate() {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required.';
    if (!form.lastName.trim()) e.lastName = 'Last name is required.';
    if (!form.employeeId.trim()) e.employeeId = 'Employee ID is required.';
    if (!form.email.trim()) {
      e.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      e.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) {
      e.phone = 'Phone number is required.';
    } else if (!/^[+\d][\d\s-]{7,15}$/.test(form.phone.trim())) {
      e.phone = 'Enter a valid phone number.';
    }
    if (!form.password) {
      e.password = 'Password is required.';
    } else if (form.password.length < 8) {
      e.password = 'Password must be at least 8 characters.';
    }
    if (form.confirmPassword !== form.password) {
      e.confirmPassword = 'Passwords do not match.';
    }
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    try {
      await api.signup(form.email, form.password, form.role === 'Employee' ? 'EMPLOYEE' : 'HR', {
        first_name: form.firstName,
        last_name: form.lastName,
        phone: form.phone,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1600);
    } catch (error) {
      setServerError(error.message);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-brand">
        <span className="brand-mark">D</span>
        <span className="auth-brand-name">Dayflow</span>
        <span className="auth-tagline">Every workday, perfectly aligned.</span>
      </div>

      <div className="auth-card auth-card-wide">
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-sub">Join your organization on Dayflow.</p>

        {success && (
          <div className="banner banner-success" role="status">
            ✅ Account created successfully! Taking you to sign in…
          </div>
        )}
        {serverError && <div className="banner banner-danger" role="alert">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="firstName">First name</label>
              <input
                id="firstName"
                className={`input${errors.firstName ? ' invalid' : ''}`}
                placeholder="Aarav"
                value={form.firstName}
                onChange={(e) => update('firstName', e.target.value)}
              />
              {errors.firstName && <p className="error-text">{errors.firstName}</p>}
            </div>

            <div className="field">
              <label htmlFor="lastName">Last name</label>
              <input
                id="lastName"
                className={`input${errors.lastName ? ' invalid' : ''}`}
                placeholder="Sharma"
                value={form.lastName}
                onChange={(e) => update('lastName', e.target.value)}
              />
              {errors.lastName && <p className="error-text">{errors.lastName}</p>}
            </div>

            <div className="field">
              <label htmlFor="employeeId">Employee ID</label>
              <input
                id="employeeId"
                className={`input${errors.employeeId ? ' invalid' : ''}`}
                placeholder="EMP007"
                value={form.employeeId}
                onChange={(e) => update('employeeId', e.target.value)}
              />
              {errors.employeeId && <p className="error-text">{errors.employeeId}</p>}
            </div>

            <div className="field">
              <label htmlFor="role">Role</label>
              <select
                id="role"
                className="select-input"
                value={form.role}
                onChange={(e) => update('role', e.target.value)}
              >
                <option>Employee</option>
                <option>HR / Admin</option>
              </select>
            </div>

            <div className="field span-2">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                className={`input${errors.email ? ' invalid' : ''}`}
                placeholder="you@dayflow.io"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
              />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>

            <div className="field span-2">
              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                type="tel"
                className={`input${errors.phone ? ' invalid' : ''}`}
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
              {errors.phone && <p className="error-text">{errors.phone}</p>}
            </div>

            <div className="field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                className={`input${errors.password ? ' invalid' : ''}`}
                placeholder="At least 8 characters"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
              />
              {errors.password && <p className="error-text">{errors.password}</p>}
            </div>

            <div className="field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                id="confirmPassword"
                type="password"
                className={`input${errors.confirmPassword ? ' invalid' : ''}`}
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => update('confirmPassword', e.target.value)}
              />
              {errors.confirmPassword && (
                <p className="error-text">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" block disabled={success}>
            Create account
          </Button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}