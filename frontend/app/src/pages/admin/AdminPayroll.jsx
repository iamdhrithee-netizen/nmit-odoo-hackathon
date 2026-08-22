/* ============================================================
   ADMIN PAYROLL
   - Stats: Total Payroll / Average / Highest / Pending count
   - Company salary table with "Edit Salary" modal per employee
   - Edits recompute Net instantly (demo state)
   ============================================================ */

import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import StatCard from '../../components/StatCard';
import { EditIcon, WalletIcon, TrendingUpIcon, ClockIcon } from '../../components/Icons';
import { payrollRows as seedRows, payrollStats, formatCurrency } from '../../data/mockData';
import { api } from '../../data/api';

export default function AdminPayroll() {
  const [rows, setRows] = useState(seedRows);
  const [editing, setEditing] = useState(null); // row being edited
  const [form, setForm] = useState({ basic: 0, allowances: 0, deductions: 0 });
  const [banner, setBanner] = useState('');
  useEffect(() => {
    api.allPayroll().then((data) => setRows(data.map((r) => ({ ...r, name: `Employee #${r.employee_id}`, employeeId: r.employee_id, basic: Number(r.basic_salary), net: Number(r.net_salary), status: 'Current' })))).catch(() => {});
  }, []);

  // Live stats recomputed after edits
  const stats = {
    total: rows.reduce((s, r) => s + r.net, 0),
    average: Math.round(rows.reduce((s, r) => s + r.net, 0) / Math.max(1, rows.length)),
    highest: Math.max(...rows.map((r) => r.net)),
    pending: rows.filter((r) => r.status === 'Pending').length,
  };

  function openEdit(row) {
    setEditing(row);
    setForm({
      basic: row.basic,
      allowances: row.allowances,
      deductions: row.deductions,
    });
    setBanner('');
  }

  function update(field, value) {
    const num = Number(value) || 0;
    setForm((f) => ({ ...f, [field]: num }));
  }

  function handleSave(e) {
    e.preventDefault();
    api.updatePayroll(editing.employee_id || editing.employeeId, { basic_salary: form.basic, allowances: form.allowances, deductions: form.deductions })
      .then((updated) => {
        setRows((prev) => prev.map((r) => r.id === editing.id ? { ...r, basic: Number(updated.basic_salary), allowances: Number(updated.allowances), deductions: Number(updated.deductions), net: Number(updated.net_salary) } : r));
        setBanner('Salary updated.');
        setEditing(null);
      })
      .catch((error) => setBanner(error.message));
  }

  return (
    <>
      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Total Monthly Payroll" value={formatCurrency(stats.total)} icon={<WalletIcon size={18} />} tone="accent" />
        <StatCard label="Average Net Salary" value={formatCurrency(stats.average)} icon={<TrendingUpIcon size={18} />} tone="success" />
        <StatCard label="Highest Net Salary" value={formatCurrency(stats.highest)} icon={<TrendingUpIcon size={18} />} tone="info" />
        <StatCard label="Pending Payroll" value={`${stats.pending} employee(s)`} icon={<ClockIcon size={18} />} tone="warning" />
      </div>

      {banner && (
        <div className="banner banner-success" role="status">
          {banner}
        </div>
      )}

      {/* Table */}
      <Card title="Salary Management" subtitle="All employees · click Edit to adjust a salary">
        <DataTable
          columns={[
            { key: 'name', label: 'Employee', render: (r) => <span className="cell-strong">{r.name}</span> },
            { key: 'employeeId', label: 'ID', render: (r) => <span className="cell-muted">{r.employeeId}</span> },
            { key: 'department', label: 'Department' },
            { key: 'basic', label: 'Basic', render: (r) => formatCurrency(r.basic) },
            { key: 'allowances', label: 'Allowances', render: (r) => formatCurrency(r.allowances) },
            { key: 'deductions', label: 'Deductions', render: (r) => `− ${formatCurrency(r.deductions)}` },
            { key: 'net', label: 'Net Salary', render: (r) => <b className="mono-num">{formatCurrency(r.net)}</b> },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              label: '',
              align: 'right',
              render: (r) => (
                <Button variant="secondary" size="sm" onClick={() => openEdit(r)}>
                  <EditIcon size={13} /> Edit
                </Button>
              ),
            },
          ]}
          rows={rows}
          rowKey={(r) => r.id}
          emptyTitle="No payroll records"
        />
      </Card>

      {/* Edit salary modal */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Edit Salary"
        subtitle={editing ? `${editing.name} · ${editing.department}` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>Save Changes</Button>
          </>
        }
      >
        <form onSubmit={handleSave} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="sal-basic">Basic salary (₹)</label>
              <input
                id="sal-basic"
                type="number"
                min="0"
                className="input"
                value={form.basic}
                onChange={(e) => update('basic', e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="sal-allow">Allowances (₹)</label>
              <input
                id="sal-allow"
                type="number"
                min="0"
                className="input"
                value={form.allowances}
                onChange={(e) => update('allowances', e.target.value)}
              />
            </div>
            <div className="field span-2">
              <label htmlFor="sal-deduct">Deductions (₹)</label>
              <input
                id="sal-deduct"
                type="number"
                min="0"
                className="input"
                value={form.deductions}
                onChange={(e) => update('deductions', e.target.value)}
              />
            </div>
          </div>

          <div className="salary-block accent">
            <p className="salary-block-label">New Net Salary</p>
            <p className="salary-block-value">
              {formatCurrency(form.basic + form.allowances - form.deductions)}
            </p>
          </div>
        </form>
      </Modal>
    </>
  );
}