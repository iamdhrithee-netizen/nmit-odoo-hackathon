/* ============================================================
   EMPLOYEES PAGE (Admin)
   - Search bar + department/status/role filters
   - Employee table with avatars and actions
   - "Add Employee" modal (adds to the demo list)
   - Row click opens an employee detail modal
   ============================================================ */

import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import Avatar from '../../components/Avatar';
import { SearchIcon, PlusIcon, UsersIcon } from '../../components/Icons';
import { employees as seedEmployees, DEPARTMENTS } from '../../data/mockData';
import { api } from '../../data/api';

const emptyForm = {
  firstName: '',
  lastName: '',
  email: '',
  department: DEPARTMENTS[0],
  jobTitle: '',
  password: '',
};

export default function Employees() {
  const [list, setList] = useState(seedEmployees);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    api.allEmployees().then((data) => setList(data.map((emp) => ({ ...emp, firstName: emp.first_name, lastName: emp.last_name, employeeId: emp.employee_id, jobTitle: emp.designation, profilePicture: emp.profile_picture_url, status: emp.employment_status })))).catch(() => {});
  }, []);

  // Apply search + filters
  const filtered = list.filter((emp) => {
    const name = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    const matchesSearch =
      !search.trim() ||
      name.includes(search.toLowerCase()) ||
      emp.email.toLowerCase().includes(search.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(search.toLowerCase());
    const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
    const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleAdd(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'Required.';
    if (!form.lastName.trim()) nextErrors.lastName = 'Required.';
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) {
      nextErrors.email = 'Valid email required.';
    }
    if (!form.jobTitle.trim()) nextErrors.jobTitle = 'Required.';
    if (form.password.length < 8) nextErrors.password = 'At least 8 characters required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    api.createEmployee({
      email: form.email,
      password: form.password,
      first_name: form.firstName,
      last_name: form.lastName,
      department: form.department,
      designation: form.jobTitle,
      joining_date: new Date().toISOString().slice(0, 10),
    }).then((created) => {
      setList((prev) => [{ ...created, firstName: created.first_name, lastName: created.last_name, employeeId: created.employee_id, jobTitle: created.designation, status: created.employment_status }, ...prev]);
      setAddOpen(false);
      setForm(emptyForm);
    }).catch((error) => setErrors({ form: error.message }));
  }

  return (
    <>
      {/* Filters */}
      <div className="filters">
        <div className="filter-search">
          <SearchIcon size={15} />
          <input
            type="search"
            placeholder="Search by name, email or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search employees"
          />
        </div>

        <select
          className="select-input"
          style={{ width: 180 }}
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter by department"
        >
          <option>All</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>

        <select
          className="select-input"
          style={{ width: 140 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option>All</option>
          <option>Active</option>
          <option>On Leave</option>
          <option>Inactive</option>
        </select>

        <Button variant="primary" onClick={() => setAddOpen(true)} style={{ marginLeft: 'auto' }}>
          <PlusIcon size={15} /> Add Employee
        </Button>
      </div>

      {/* Table */}
      <Card title={`Employees (${filtered.length})`} subtitle="Click a row to view full details">
        <DataTable
          columns={[
            {
              key: 'name',
              label: 'Employee',
              render: (r) => (
                <span className="row">
                  <Avatar name={`${r.firstName} ${r.lastName}`} size="sm" />
                  <span>
                    <span className="cell-strong">{r.firstName} {r.lastName}</span>
                    <br />
                    <span className="cell-muted">{r.employeeId}</span>
                  </span>
                </span>
              ),
            },
            { key: 'email', label: 'Email' },
            { key: 'department', label: 'Department' },
            { key: 'jobTitle', label: 'Job Title' },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              label: '',
              align: 'right',
              render: () => (
                <span
                  className="btn btn-ghost btn-sm"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  View
                </span>
              ),
            },
          ]}
          rows={filtered}
          rowKey={(r) => r.employeeId}
          onRowClick={(row) => setSelected(row)}
          emptyTitle="No employees match your filters"
          emptyDescription="Try clearing the search or choosing a different department."
        />
      </Card>

      {/* Add employee modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Employee"
        subtitle="Demo only — the record is added to the local list."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Employee</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="ne-first">First name</label>
              <input id="ne-first" className={`input${errors.firstName ? ' invalid' : ''}`}
                value={form.firstName} onChange={(e) => update('firstName', e.target.value)} />
              {errors.firstName && <p className="error-text">{errors.firstName}</p>}
            </div>
            <div className="field">
              <label htmlFor="ne-last">Last name</label>
              <input id="ne-last" className={`input${errors.lastName ? ' invalid' : ''}`}
                value={form.lastName} onChange={(e) => update('lastName', e.target.value)} />
              {errors.lastName && <p className="error-text">{errors.lastName}</p>}
            </div>
            <div className="field span-2">
              <label htmlFor="ne-email">Email</label>
              <input id="ne-email" type="email" className={`input${errors.email ? ' invalid' : ''}`}
                placeholder="name@dayflow.io"
                value={form.email} onChange={(e) => update('email', e.target.value)} />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>
            <div className="field">
              <label htmlFor="ne-dept">Department</label>
              <select id="ne-dept" className="select-input"
                value={form.department} onChange={(e) => update('department', e.target.value)}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="ne-title">Job title</label>
              <input id="ne-title" className={`input${errors.jobTitle ? ' invalid' : ''}`}
                placeholder="e.g. QA Engineer"
                value={form.jobTitle} onChange={(e) => update('jobTitle', e.target.value)} />
              {errors.jobTitle && <p className="error-text">{errors.jobTitle}</p>}
            </div>
            <div className="field span-2">
              <label htmlFor="ne-password">Temporary password</label>
              <input id="ne-password" type="password" className={`input${errors.password ? ' invalid' : ''}`}
                value={form.password} onChange={(e) => update('password', e.target.value)} />
              {errors.password && <p className="error-text">{errors.password}</p>}
            </div>
          </div>
          {errors.form && <p className="error-text">{errors.form}</p>}
        </form>
      </Modal>

      {/* Employee detail modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        wide
        title={selected ? `${selected.firstName} ${selected.lastName}` : ''}
        subtitle={selected ? `${selected.jobTitle} · ${selected.department}` : ''}
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
        }
      >
        {selected && (
          <>
            <div className="row mb-16">
              <Avatar name={`${selected.firstName} ${selected.lastName}`} size="lg" />
              <StatusBadge status={selected.status} />
            </div>
            <div className="detail-rows">
              <Detail label="Employee ID" value={selected.employeeId} />
              <Detail label="Email" value={selected.email} />
              <Detail label="Phone" value={selected.phone} />
              <Detail label="Department" value={selected.department} />
              <Detail label="Job Title" value={selected.jobTitle} />
              <Detail label="Joining Date" value={selected.joiningDate} />
              <Detail label="Employment Type" value={selected.employmentType} />
              <Detail label="Manager" value={selected.manager} />
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="detail-row-label">{label}</p>
      <p className="detail-row-value">{value}</p>
    </div>
  );
}