/* ============================================================
   ADMIN ATTENDANCE
   - Today's stats (Present / Absent / On Leave / Late)
   - Company-wide attendance table with date + department filters
   ============================================================ */

import { useState } from 'react';
import Card from '../../components/Card';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { CheckCircleIcon, AlertCircleIcon, PlaneIcon, ClockIcon } from '../../components/Icons';
import {
  adminAttendance,
  adminTodayStats,
  DEPARTMENTS,
  formatDate,
  toISODate,
} from '../../data/mockData';

export default function AdminAttendance() {
  const [dateFilter, setDateFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const dates = ['All', ...new Set(adminAttendance.map((r) => r.date))];

  const filtered = adminAttendance.filter(
    (r) =>
      (dateFilter === 'All' || r.date === dateFilter) &&
      (deptFilter === 'All' || r.department === deptFilter)
  );

  return (
    <>
      {/* Today's stats */}
      <div className="stats-grid">
        <StatCard label="Present" value={adminTodayStats.presentToday} icon={<CheckCircleIcon size={18} />} tone="success" />
        <StatCard label="Absent" value={Math.max(0, adminTodayStats.totalEmployees - adminTodayStats.presentToday - adminTodayStats.onLeaveToday)} icon={<AlertCircleIcon size={18} />} tone="danger" />
        <StatCard label="On Leave" value={adminTodayStats.onLeaveToday} icon={<PlaneIcon size={18} />} tone="info" />
        <StatCard label="Late Arrivals" value={adminTodayStats.lateToday} icon={<ClockIcon size={18} />} tone="warning" />
      </div>

      {/* Filters */}
      <div className="filters">
        <select
          className="select-input"
          style={{ width: 190 }}
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
        >
          {dates.map((d) => (
            <option key={d} value={d}>
              {d === 'All' ? 'All dates' : formatDate(d)}
            </option>
          ))}
        </select>

        <select
          className="select-input"
          style={{ width: 190 }}
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          aria-label="Filter by department"
        >
          <option>All</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </select>

        <span className="small muted" style={{ marginLeft: 'auto' }}>
          Showing {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <Card title="Attendance Records" subtitle="Last 7 working days across all employees">
        <DataTable
          columns={[
            { key: 'name', label: 'Employee', render: (r) => <span className="cell-strong">{r.name}</span> },
            { key: 'employeeId', label: 'ID', render: (r) => <span className="cell-muted">{r.employeeId}</span> },
            { key: 'department', label: 'Department' },
            { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
            { key: 'checkIn', label: 'Check In', render: (r) => r.checkIn || '—' },
            { key: 'checkOut', label: 'Check Out', render: (r) => r.checkOut || '—' },
            { key: 'hours', label: 'Hours' },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
          rows={filtered}
          rowKey={(r) => `${r.employeeId}-${r.date}`}
          emptyTitle="No records for this filter"
          emptyDescription="Try a different date or department."
        />
      </Card>
    </>
  );
}