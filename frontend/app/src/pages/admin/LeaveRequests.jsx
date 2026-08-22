/* ============================================================
   LEAVE REQUESTS (Admin / HR)
   - Stats: Pending / Approved / Rejected counts
   - Requests table with Approve & Reject actions
   - Reject opens a confirmation modal that asks for a reason
   - Approvals update the table instantly (demo state)
   ============================================================ */

import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import StatCard from '../../components/StatCard';
import {
  CheckCircleIcon,
  ClockIcon,
  AlertCircleIcon,
} from '../../components/Icons';
import { allLeaveRequests as seedRequests, formatDate } from '../../data/mockData';
import { api } from '../../data/api';

export default function LeaveRequests() {
  const [requests, setRequests] = useState(seedRequests);
  const [rejecting, setRejecting] = useState(null); // request being rejected
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [banner, setBanner] = useState('');
  useEffect(() => { api.allLeave().then(setRequests).catch(() => {}); }, []);

  const counts = {
    pending: requests.filter((r) => r.status === 'PENDING').length,
    approved: requests.filter((r) => r.status === 'APPROVED').length,
    rejected: requests.filter((r) => r.status === 'REJECTED').length,
  };

  // Demo only — later: PATCH /api/leaves/:id with the new status
  async function approve(request) {
    const updated = await api.approveLeave(request.id);
    setRequests((prev) => prev.map((r) => (r.id === request.id ? updated : r)));
    setBanner('Leave request approved.');
  }

  function openReject(request) {
    setRejecting(request);
    setRejectReason('');
    setRejectError('');
  }

  function confirmReject() {
    if (!rejectReason.trim()) {
      setRejectError('Please provide a reason for rejection.');
      return;
    }
    api.rejectLeave(rejecting.id, rejectReason).then((updated) => {
      setRequests((prev) => prev.map((r) => (r.id === rejecting.id ? updated : r)));
      setBanner('Leave request rejected.');
      setRejecting(null);
    }).catch((error) => setRejectError(error.message));
  }

  return (
    <>
      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Pending" value={counts.pending} icon={<ClockIcon size={18} />} tone="warning" />
        <StatCard label="Approved" value={counts.approved} icon={<CheckCircleIcon size={18} />} tone="success" />
        <StatCard label="Rejected" value={counts.rejected} icon={<AlertCircleIcon size={18} />} tone="danger" />
        <StatCard label="Total Requests" value={requests.length} icon={<CheckCircleIcon size={18} />} tone="accent" />
      </div>

      {banner && (
        <div className="banner banner-success" role="status">
          {banner}
        </div>
      )}

      {/* Table */}
      <Card title="Leave Requests" subtitle="Approve or reject employee leave applications">
        <DataTable
          columns={[
            { key: 'name', label: 'Employee', render: (r) => <span className="cell-strong">Employee #{r.employee_id}</span> },
            { key: 'type', label: 'Leave Type', render: (r) => r.leave_type },
            { key: 'startDate', label: 'Start', render: (r) => formatDate(r.start_date) },
            { key: 'endDate', label: 'End', render: (r) => formatDate(r.end_date) },
            { key: 'days', label: 'Days', render: (r) => daysBetween(r.start_date, r.end_date) },
            { key: 'reason', label: 'Reason', render: (r) => <span className="cell-muted">{r.reason}</span> },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              label: 'Actions',
              align: 'right',
              render: (r) =>
                r.status === 'PENDING' ? (
                  <span className="table-actions">
                    <Button variant="success" size="sm" onClick={() => approve(r)}>
                      Approve
                    </Button>
                    <Button variant="danger-outline" size="sm" onClick={() => openReject(r)}>
                      Reject
                    </Button>
                  </span>
                ) : (
                  <span className="small faint">No action needed</span>
                ),
            },
          ]}
          rows={requests}
          rowKey={(r) => r.id}
          emptyTitle="No leave requests"
          emptyDescription="New requests from employees will appear here."
        />
      </Card>

      {/* Reject modal — asks for a reason */}
      <Modal
        open={!!rejecting}
        onClose={() => setRejecting(null)}
        title="Reject leave request?"
        subtitle={
          rejecting
            ? `${rejecting.name} · ${rejecting.type} · ${rejecting.days} day(s)`
            : ''
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmReject}>
              Confirm Rejection
            </Button>
          </>
        }
      >
        <div className="field">
          <label htmlFor="reject-reason">Reason for rejection</label>
          <textarea
            id="reject-reason"
            className={`textarea${rejectError ? ' invalid' : ''}`}
            placeholder="e.g. Team is short-staffed during this period…"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
          {rejectError && <p className="error-text">{rejectError}</p>}
        </div>
      </Modal>
    </>
  );
}

function daysBetween(start, end) {
  return Math.round((new Date(end) - new Date(start)) / 86400000) + 1;
}