/* ============================================================
   EMPLOYEE PROFILE
   - Profile hero (avatar, name, title, dept, employee ID)
   - Personal Information  → editable via "Edit Profile"
   - Job Information       → read-only
   - Salary summary        → read-only
   ============================================================ */

import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import Avatar from '../../components/Avatar';
import Button from '../../components/Button';
import { EditIcon, MailIcon, PhoneIcon, MapPinIcon } from '../../components/Icons';
import { currentEmployee, formatCurrency } from '../../data/mockData';
import { api } from '../../data/api';

export default function EmployeeProfile() {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    api.myProfile().then((data) => {
      setProfile(data);
      setPersonal({
        firstName: data.first_name,
        lastName: data.last_name,
        email: data.email,
        phone: data.phone || '',
        address: data.address || '',
      });
    }).catch(() => {});
  }, []);

  // Local editable copy of the personal fields.
  // With a backend: load from GET /api/me, save with PUT /api/profile.
  const [personal, setPersonal] = useState({
    firstName: currentEmployee.firstName,
    lastName: currentEmployee.lastName,
    email: currentEmployee.email,
    phone: currentEmployee.phone,
    address: currentEmployee.address,
  });

  function update(field, value) {
    setPersonal((p) => ({ ...p, [field]: value }));
    setSaved(false);
  }

  async function handleSave(e) {
    e.preventDefault();
    await api.updateMyProfile({ first_name: personal.firstName, last_name: personal.lastName, phone: personal.phone, address: personal.address });
    setEditing(false);
    setSaved(true); // demo only — no API call yet
  }

  const fullName = `${personal.firstName} ${personal.lastName}`;
  const employee = profile || currentEmployee;
  const salary = currentEmployee.salary;
  const net = salary.basic + salary.allowances - salary.deductions;

  return (
    <>
      {/* Profile hero */}
      <div className="card card-pad mb-20">
        <div className="profile-hero">
          <Avatar name={fullName} size="xl" ring />
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 800 }}>{fullName}</h2>
            <p className="muted small">
              {employee.jobTitle || employee.designation} · {employee.department}
            </p>
            <div className="profile-meta-chips">
              <span className="meta-chip">ID: {employee.employeeId || employee.employee_id}</span>
              <span className="meta-chip">{employee.employmentType || employee.employment_status}</span>
              <span className="meta-chip">Joined {employee.joiningDate || employee.joining_date}</span>
            </div>
          </div>

          <div style={{ marginLeft: 'auto' }}>
            {!editing ? (
              <Button variant="secondary" onClick={() => setEditing(true)}>
                <EditIcon size={15} /> Edit Profile
              </Button>
            ) : (
              <div className="row">
                <Button variant="ghost" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleSave}>
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {saved && (
        <div className="banner banner-success" role="status">
          ✅ Profile updated successfully. (Demo only — no data is sent anywhere.)
        </div>
      )}

      {/* Personal information */}
      <Card title="Personal Information" subtitle={editing ? 'You are editing this section' : undefined}>
        {editing ? (
          <form onSubmit={handleSave} noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="pf-first">First name</label>
                <input
                  id="pf-first"
                  className="input"
                  value={personal.firstName}
                  onChange={(e) => update('firstName', e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="pf-last">Last name</label>
                <input
                  id="pf-last"
                  className="input"
                  value={personal.lastName}
                  onChange={(e) => update('lastName', e.target.value)}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="pf-email">Email</label>
                <input
                  id="pf-email"
                  type="email"
                  className="input"
                  value={personal.email}
                  onChange={(e) => update('email', e.target.value)}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="pf-phone">Phone</label>
                <input
                  id="pf-phone"
                  className="input"
                  value={personal.phone}
                  onChange={(e) => update('phone', e.target.value)}
                />
              </div>
              <div className="field span-2">
                <label htmlFor="pf-address">Address</label>
                <textarea
                  id="pf-address"
                  className="textarea"
                  value={personal.address}
                  onChange={(e) => update('address', e.target.value)}
                />
              </div>
            </div>
            <Button type="submit" variant="primary">Save Changes</Button>
          </form>
        ) : (
          <div className="info-grid">
            <InfoItem icon={<UserGlyph />} label="Full Name" value={fullName} />
            <InfoItem icon={<MailIcon size={14} />} label="Email" value={personal.email} />
            <InfoItem icon={<PhoneIcon size={14} />} label="Phone" value={personal.phone} />
            <InfoItem icon={<MapPinIcon size={14} />} label="Address" value={personal.address} />
          </div>
        )}
      </Card>

      {/* Job information */}
      <div className="mt-16">
        <Card title="Job Information">
          <div className="info-grid">
            <InfoItem label="Employee ID" value={currentEmployee.employeeId} />
            <InfoItem label="Job Title" value={currentEmployee.jobTitle} />
            <InfoItem label="Department" value={currentEmployee.department} />
            <InfoItem label="Joining Date" value={currentEmployee.joiningDate} />
            <InfoItem label="Employment Type" value={currentEmployee.employmentType} />
            <InfoItem label="Manager" value={currentEmployee.manager} />
          </div>
        </Card>
      </div>

      {/* Salary */}
      <div className="mt-16">
        <Card title="Salary" subtitle="Monthly compensation breakdown">
          <div className="salary-summary">
            <div className="salary-block">
              <p className="salary-block-label">Basic Salary</p>
              <p className="salary-block-value">{formatCurrency(salary.basic)}</p>
            </div>
            <div className="salary-block">
              <p className="salary-block-label">Allowances</p>
              <p className="salary-block-value">{formatCurrency(salary.allowances)}</p>
            </div>
            <div className="salary-block">
              <p className="salary-block-label">Deductions</p>
              <p className="salary-block-value">− {formatCurrency(salary.deductions)}</p>
            </div>
            <div className="salary-block accent">
              <p className="salary-block-label">Net Salary</p>
              <p className="salary-block-value">{formatCurrency(net)}</p>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div>
      <p className="info-item-label row gap-4">
        {icon} {label}
      </p>
      <p className="info-item-value">{value}</p>
    </div>
  );
}

function UserGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}