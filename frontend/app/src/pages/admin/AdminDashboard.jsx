/* ============================================================
   ADMIN / HR DASHBOARD
   - Greeting header
   - 4 stat cards (Total Employees, Present Today, On Leave,
     Pending Requests)
   - Quick action tiles
   - Attendance Overview bar chart (pure CSS)
   - Department distribution bars
   - Pending leave requests preview + recent activity
   ============================================================ */

import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  UsersIcon,
  CheckCircleIcon,
  PlaneIcon,
  FileTextIcon,
  UserIcon,
  CalendarIcon,
  WalletIcon,
  PlusIcon,
} from '../../components/Icons';
import {
  adminTodayStats,
  attendanceOverview,
  departmentDistribution,
  allLeaveRequests,
  recentActivity,
  getGreeting,
} from '../../data/mockData';
import { api } from '../../data/api';

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  useEffect(() => { api.adminDashboard().then(setDashboard).catch(() => {}); }, []);
  const pending = allLeaveRequests.filter((l) => l.status === 'Pending');
  const maxBar = Math.max(
    ...attendanceOverview.map((m) => m.onTime + m.late + m.absent)
  );
  const maxDept = Math.max(...departmentDistribution.map((d) => d.count));

  return (
    <>
      {/* Greeting */}
      <div className="page-head">
        <div>
          <h2 className="page-title">{getGreeting()}, Admin 👋</h2>
          <p className="page-sub">Here's your workforce overview.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Total Employees" value={dashboard?.total_employees ?? adminTodayStats.totalEmployees} icon={<UsersIcon size={18} />} tone="accent" trend="up" trendLabel="live database" />
        <StatCard label="Present Today" value={dashboard?.present_today ?? adminTodayStats.presentToday} icon={<CheckCircleIcon size={18} />} tone="success" />
        <StatCard label="On Leave" value={dashboard?.on_leave_today ?? adminTodayStats.onLeaveToday} icon={<PlaneIcon size={18} />} tone="info" />
        <StatCard label="Pending Requests" value={dashboard?.pending_leave ?? pending.length} icon={<FileTextIcon size={18} />} tone="warning" />
      </div>

      {/* Quick actions */}
      <div className="quick-actions mb-20">
        <Link to="/admin/employees" className="quick-action">
          <span className="quick-action-icon"><PlusIcon size={17} /></span>
          Add Employee
        </Link>
        <Link to="/admin/attendance" className="quick-action">
          <span className="quick-action-icon"><CalendarIcon size={17} /></span>
          View Attendance
        </Link>
        <Link to="/admin/leave" className="quick-action">
          <span className="quick-action-icon"><FileTextIcon size={17} /></span>
          Review Leave
        </Link>
        <Link to="/admin/payroll" className="quick-action">
          <span className="quick-action-icon"><WalletIcon size={17} /></span>
          View Payroll
        </Link>
      </div>

      <div className="dash-layout">
        {/* LEFT COLUMN — charts */}
        <div className="stack-col">
          <Card
            title="Attendance Overview"
            subtitle="On-time vs late vs absent check-ins per month"
            action={
              <div className="legend">
                <span><i className="legend-dot" style={{ background: '#12b76a' }} /> On Time</span>
                <span><i className="legend-dot" style={{ background: '#f79009' }} /> Late IN</span>
                <span><i className="legend-dot" style={{ background: '#d92d20' }} /> Absent</span>
              </div>
            }
          >
            <div className="bars-chart">
              {attendanceOverview.map((m) => (
                <div key={m.month} className="bar-col">
                  <div className="bar-stack">
                    <div
                      className="bar-seg"
                      title={`On time: ${m.onTime}`}
                      style={{ height: `${(m.onTime / maxBar) * 100}%`, background: '#12b76a' }}
                    />
                    <div
                      className="bar-seg"
                      title={`Late: ${m.late}`}
                      style={{ height: `${(m.late / maxBar) * 100}%`, background: '#f79009' }}
                    />
                    <div
                      className="bar-seg"
                      title={`Absent: ${m.absent}`}
                      style={{ height: `${(m.absent / maxBar) * 100}%`, background: '#d92d20' }}
                    />
                  </div>
                  <span className="bar-month">{m.month}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Department Distribution" subtitle="Employees per department">
            <div className="stack gap-12">
              {departmentDistribution.map((d) => (
                <div key={d.department}>
                  <div className="row between mb-8">
                    <span className="small bold">{d.department}</span>
                    <span className="small muted mono-num">{d.count}</span>
                  </div>
                  <div className="progress">
                    <div
                      className="progress-bar"
                      style={{ width: `${(d.count / maxDept) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN — lists */}
        <div className="stack-col">
          <Card
            title="Pending Leave Requests"
            subtitle={`${pending.length} awaiting your approval`}
            action={
              <Link to="/admin/leave" className="small bold">
                View all →
              </Link>
            }
          >
            {pending.length === 0 ? (
              <p className="empty-state">🎉 All caught up! No pending requests.</p>
            ) : (
              <ul className="activity-list">
                {pending.slice(0, 4).map((l) => (
                  <li key={l.id} className="activity-item">
                    <span className="activity-icon" style={{ backgroundColor: '#f0f9ff', color: '#0e7090' }}>
                      <UserIcon size={14} />
                    </span>
                    <span className="activity-text">
                      <b>{l.name}</b> · {l.type}
                      <br />
                      <span className="small muted">{l.days} day(s)</span>
                    </span>
                    <span className="activity-time">{l.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Recent Activity">
            <ul className="activity-list">
              {recentActivity.slice(0, 4).map((item, i) => (
                <li key={i} className="activity-item">
                  <span className="activity-icon" style={{ backgroundColor: '#eef2ff', color: '#4f46e5' }}>
                    <CheckCircleIcon size={14} />
                  </span>
                  <span className="activity-text">{item.text}</span>
                  <span className="activity-time">{item.time}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Top Performers">
            <ul className="activity-list">
              {[...departmentDistribution].slice(0, 3).map((d) => (
                <li key={d.department} className="activity-item">
                  <span className="activity-icon" style={{ backgroundColor: '#fffaeb', color: '#dc6803' }}>
                    <UsersIcon size={14} />
                  </span>
                  <span className="activity-text">
                    {d.department}: <b>{d.count} employees</b>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}