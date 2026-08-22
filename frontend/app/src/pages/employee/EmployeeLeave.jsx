/* ============================================================
   EMPLOYEE LEAVE
   - Balance summary cards (Total / Used / Remaining / Pending)
   - "Apply for Leave" button opens a modal form
   - Submitted requests appear instantly in the history table
     (demo state — will become an API call later)
   ============================================================ */

import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { PlaneIcon } from '../../components/Icons';
import { formatDate } from '../../data/mockData';
import { api } from '../../data/api';

const LEAVE_TYPES = ['PAID', 'SICK', 'UNPAID'];

export default function EmployeeLeave() {
  const [leaves, setLeaves] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  useEffect(() => {
    api.myLeave().then(setLeaves).catch((error) => setLoadError(error.message));
  }, []);

  // Recompute pending count from the live list
  const summary = {
    total: 24,
    used: leaves.filter((l) => l.status === 'APPROVED').reduce((sum, l) => sum + daysBetween(l.start_date, l.end_date), 0),
    remaining: Math.max(0, 24 - leaves.filter((l) => l.status === 'APPROVED').reduce((sum, l) => sum + daysBetween(l.start_date, l.end_date), 0)),
    pending: leaves.filter((l) => l.status === 'PENDING').length,
  };

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};

    if (!form.startDate) nextErrors.startDate = 'Start date is required.';
    if (!form.endDate) nextErrors.endDate = 'End date is required.';
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      nextErrors.endDate = 'End date cannot be before the start date.';
    }
    if (!form.reason.trim()) nextErrors.reason = 'Please add a short reason.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    api.submitLeave({ leave_type: form.type, start_date: form.startDate, end_date: form.endDate, remarks: form.reason })
      .then((created) => {
        setLeaves((prev) => [created, ...prev]);
        setModalOpen(false);
        setForm(emptyForm);
        setSuccessMsg('Leave application submitted! It is now pending approval.');
      })
      .catch((error) => setErrors({ form: error.message }));
  }

  return (
    <>
      {/* Balance cards */}
      <div className="balance-grid">
        <BalanceCard label="Total Leave" value={summary.total} unit="days / year" percent={100} tone="" />
        <BalanceCard
          label="Used"
          value={summary.used}
          unit="days"
          percent={(summary.used / summary.total) * 100}
          tone=""
        />
        <BalanceCard
          label="Remaining"
          value={summary.remaining}
          unit="days"
          percent={(summary.remaining / summary.total) * 100}
          tone="success"
        />
        <BalanceCard
          label="Pending Requests"
          value={summary.pending}
          unit="awaiting approval"
          percent={summary.pending > 0 ? 40 : 0}
          tone="warning"
        />
      </div>

      {/* History */}
      <Card
        title="My Leave History"
        subtitle="All your leave requests and their current status"
        action={
          <Button variant="primary" onClick={() => setModalOpen(true)}>
            <PlaneIcon size={15} /> Apply for Leave
          </Button>
        }
      >
        {successMsg && (
          <div className="banner banner-success" role="status">
            ✅ {successMsg}
          </div>
        )}

        <DataTable
          columns={[
            { key: 'type', label: 'Type', render: (r) => <span className="cell-strong">{r.leave_type}</span> },
            { key: 'startDate', label: 'Start Date', render: (r) => formatDate(r.start_date) },
            { key: 'endDate', label: 'End Date', render: (r) => formatDate(r.end_date) },
            { key: 'days', label: 'Days', render: (r) => daysBetween(r.start_date, r.end_date) },
            { key: 'reason', label: 'Reason', render: (r) => <span className="cell-muted">{r.reason}</span> },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
          rows={leaves}
          rowKey={(r) => r.id}
          emptyTitle="No leave requests yet"
          emptyDescription='Click "Apply for Leave" to create your first request.'
        />
      </Card>
      {loadError && <div className="banner banner-danger">{loadError}</div>}

      {/* Apply modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Apply for Leave"
        subtitle="Your request will be sent to HR for approval."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Submit Request
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="leave-type">Leave type</label>
            <select
              id="leave-type"
              className="select-input"
              value={form.type}
              onChange={(e) => update('type', e.target.value)}
            >
              {LEAVE_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="leave-start">Start date</label>
              <input
                id="leave-start"
                type="date"
                className={`input${errors.startDate ? ' invalid' : ''}`}
                value={form.startDate}
                onChange={(e) => update('startDate', e.target.value)}
              />
              {errors.startDate && <p className="error-text">{errors.startDate}</p>}
            </div>
            <div className="field">
              <label htmlFor="leave-end">End date</label>
              <input
                id="leave-end"
                type="date"
                className={`input${errors.endDate ? ' invalid' : ''}`}
                value={form.endDate}
                onChange={(e) => update('endDate', e.target.value)}
              />
              {errors.endDate && <p className="error-text">{errors.endDate}</p>}
            </div>
          </div>

          <div className="field">
            <label htmlFor="leave-reason">Reason / remarks</label>
            <textarea
              id="leave-reason"
              className={`textarea${errors.reason ? ' invalid' : ''}`}
              placeholder="Briefly explain why you need leave…"
              value={form.reason}
              onChange={(e) => update('reason', e.target.value)}
            />
            {errors.reason && <p className="error-text">{errors.reason}</p>}
          </div>
        </form>
      </Modal>
    </>
  );
}

function BalanceCard({ label, value, unit, percent, tone }) {
  return (
    <div className="balance-card">
      <div className="balance-top">
        <span className="stat-label">{label}</span>
      </div>
      <p className="balance-value mono-num">{value}</p>
      <p className="balance-unit mb-8">{unit}</p>
      <div className="progress">
        <div
          className={`progress-bar ${tone}`}
          style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        />
      </div>
    </div>
  );
}

function daysBetween(start, end) {
  return Math.round((new Date(end) - new Date(start)) / 86400000) + 1;
}