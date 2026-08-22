/* ============================================================
   EMPLOYEE DASHBOARD
   - Greeting header
   - 4 stat cards (Attendance, Leave Balance, Working Days, Next Payroll)
   - Today's attendance card with working Check In / Check Out buttons
   - Quick action tiles
   - Recent activity + Upcoming lists
   ============================================================ */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/Card';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  CalendarIcon,
  PlaneIcon,
  BriefcaseIcon,
  WalletIcon,
  UserIcon,
  ClockIcon,
  LoginIcon,
  LogoutIcon,
  CheckCircleIcon,
} from '../../components/Icons';
import {
  currentEmployee,
  myAttendanceSummary,
  myLeaveSummary,
  recentActivity,
  upcomingItems,
  getGreeting,
} from '../../data/mockData';
import { api } from '../../data/api';

/* Soft background colors for activity icons */
const ACTIVITY_TONES = {
  success: { bg: '#ecfdf3', color: '#12b76a' },
  info: { bg: '#f0f9ff', color: '#0e7090' },
  purple: { bg: '#f4f3ff', color: '#7c3aed' },
  warning: { bg: '#fffaeb', color: '#dc6803' },
  neutral: { bg: '#f2f4f7', color: '#667085' },
};

export default function EmployeeDashboard() {
  // Today's attendance is interactive demo state.
  // When the backend exists, these come from the API instead.
  const [today, setToday] = useState({
    checkIn: null,
    checkOut: null,
    status: 'Not Checked In',
  });
  const [dashboard, setDashboard] = useState(null);
  useEffect(() => { api.employeeDashboard().then(setDashboard).catch(() => {}); }, []);
  useEffect(() => {
    api.todayAttendance().then((record) => {
      if (record) setToday({ checkIn: record.check_in, checkOut: record.check_out, status: record.status });
    }).catch(() => {});
  }, []);

  function nowTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  async function handleCheckIn() {
    const record = await api.checkIn();
    setToday({ checkIn: record.check_in, checkOut: record.check_out, status: record.status });
  }

  async function handleCheckOut() {
    const record = await api.checkOut();
    setToday((t) => ({ ...t, checkOut: record.check_out, status: record.status }));
  }

  const attendance = dashboard?.attendance || myAttendanceSummary;
  const attendanceRate = Math.round(
    (attendance.PRESENT ?? attendance.present) /
      Math.max(
        1,
        (attendance.PRESENT ?? attendance.present) +
          (attendance.ABSENT ?? attendance.absent) +
          (attendance.LEAVE ?? attendance.leave) +
          (attendance.HALF_DAY ?? attendance.halfDay)
      )) *
      100
  );

  return (
    <>
      {/* Greeting */}
      <div className="page-head">
        <div>
          <h2 className="page-title">
            {getGreeting()}, {currentEmployee.firstName} 👋
          </h2>
          <p className="page-sub">Here's what's happening with your work today.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        <StatCard
          label="Attendance"
          value={`${attendanceRate}%`}
          icon={<CalendarIcon size={18} />}
          tone="accent"
          trend="up"
          trendLabel="this month"
        />
        <StatCard
          label="Leave Balance"
          value={`${myLeaveSummary.remaining} days`}
          icon={<PlaneIcon size={18} />}
          tone="info"
          trendLabel={`${dashboard?.pending_leave ?? myLeaveSummary.pending} pending request`}
        />
        <StatCard
          label="Working Days"
          value={(attendance.PRESENT ?? attendance.present) + (attendance.HALF_DAY ?? attendance.halfDay) * 0.5}
          icon={<BriefcaseIcon size={18} />}
          tone="success"
          trendLabel="in August"
        />
        <StatCard
          label="Next Payroll"
          value="01 Sep"
          icon={<WalletIcon size={18} />}
          tone="warning"
          trendLabel="salary credit"
        />
      </div>

      <div className="dash-layout">
        {/* LEFT COLUMN */}
        <div className="stack-col">
          {/* Today's attendance */}
          <Card title="Today's Attendance" subtitle={new Date().toDateString()}>
            <div className="today-times">
              <div className="time-block">
                <p className="time-label">Check In</p>
                <p className="time-value">{today.checkIn || '—'}</p>
              </div>
              <div className="time-block">
                <p className="time-label">Check Out</p>
                <p className="time-value">{today.checkOut || '—'}</p>
              </div>
              <div className="time-block">
                <p className="time-label">Status</p>
                <p style={{ marginTop: 4 }}>
                  <StatusBadge status={today.status} />
                </p>
              </div>
            </div>

            <div className="today-actions">
              <button
                className="btn btn-primary"
                onClick={handleCheckIn}
                disabled={!!today.checkIn}
              >
                <LoginIcon size={15} /> Check In
              </button>
              <button
                className="btn btn-secondary"
                onClick={handleCheckOut}
                disabled={!today.checkIn || !!today.checkOut}
              >
                <LogoutIcon size={15} /> Check Out
              </button>
            </div>
          </Card>

          {/* Quick actions */}
          <Card title="Quick Actions">
            <div className="quick-actions">
              <Link to="/employee/profile" className="quick-action">
                <span className="quick-action-icon"><UserIcon size={17} /></span>
                View Profile
              </Link>
              <Link to="/employee/leave" className="quick-action">
                <span className="quick-action-icon"><PlaneIcon size={17} /></span>
                Apply Leave
              </Link>
              <Link to="/employee/attendance" className="quick-action">
                <span className="quick-action-icon"><CalendarIcon size={17} /></span>
                View Attendance
              </Link>
              <Link to="/employee/payroll" className="quick-action">
                <span className="quick-action-icon"><WalletIcon size={17} /></span>
                View Payroll
              </Link>
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN */}
        <div className="stack-col">
          {/* Recent activity */}
          <Card title="Recent Activity" subtitle="Last few days">
            <ul className="activity-list">
              {recentActivity.map((item, i) => {
                const tone = ACTIVITY_TONES[item.color] || ACTIVITY_TONES.neutral;
                return (
                  <li key={i} className="activity-item">
                    <span className="activity-icon" style={{ backgroundColor: tone.bg, color: tone.color }}>
                      <ActivityGlyph type={item.icon} />
                    </span>
                    <span className="activity-text">{item.text}</span>
                    <span className="activity-time">{item.time}</span>
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* Upcoming */}
          <Card title="Upcoming">
            <div>
              {upcomingItems.map((item, i) => (
                <div key={i} className="upcoming-item">
                  <span className="upcoming-date">
                    <b>{item.day}</b>
                    <span>{item.month}</span>
                  </span>
                  <div>
                    <p className="bold small">{item.title}</p>
                    <p className="small muted">{item.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}

/* Small glyph per activity type */
function ActivityGlyph({ type }) {
  const size = 14;
  switch (type) {
    case 'check-in':
      return <LoginIcon size={size} />;
    case 'check-out':
      return <LogoutIcon size={size} />;
    case 'leave':
      return <PlaneIcon size={size} />;
    case 'profile':
      return <UserIcon size={size} />;
    case 'salary':
      return <WalletIcon size={size} />;
    default:
      return <ClockIcon size={size} />;
  }
}