/* ============================================================
   EMPLOYEE ATTENDANCE
   - Month summary stat cards
   - Weekly summary cards
   - Interactive month calendar with color-coded days
   - Full attendance table for the current month
   ============================================================ */

import Card from '../../components/Card';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { CheckCircleIcon, AlertCircleIcon, PlaneIcon, ClockIcon } from '../../components/Icons';
import { myAttendance, myAttendanceSummary, weeklySummary, formatDate } from '../../data/mockData';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function EmployeeAttendance() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const todayISO = toISO(now);

  // Build calendar cells (Monday-first grid)
  const firstDow = new Date(year, month, 1).getDay(); // 0=Sun
  const leadingBlanks = (firstDow + 6) % 7; // shift so Monday is first
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const attendanceByDate = Object.fromEntries(myAttendance.map((r) => [r.date, r]));

  const cells = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const iso = toISO(date);
    const dow = date.getDay();
    cells.push({
      day: d,
      iso,
      weekend: dow === 0 || dow === 6,
      future: iso > todayISO,
      record: attendanceByDate[iso] || null,
      isToday: iso === todayISO,
    });
  }

  return (
    <>
      {/* Month summary */}
      <div className="stats-grid">
        <StatCard label="Present Days" value={myAttendanceSummary.present} icon={<CheckCircleIcon size={18} />} tone="success" />
        <StatCard label="Absent Days" value={myAttendanceSummary.absent} icon={<AlertCircleIcon size={18} />} tone="danger" />
        <StatCard label="Leave Days" value={myAttendanceSummary.leave} icon={<PlaneIcon size={18} />} tone="info" />
        <StatCard label="Half Days" value={myAttendanceSummary.halfDay} icon={<ClockIcon size={18} />} tone="warning" />
      </div>

      {/* Weekly summary */}
      <div className="week-cards mb-20">
        {weeklySummary.map((w) => (
          <div key={w.label} className="week-card">
            <p className="week-card-label">{w.label}</p>
            <p className="week-card-value">{w.present} present</p>
          </div>
        ))}
      </div>

      {/* Calendar */}
      <Card
        title={`Calendar — ${now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`}
        subtitle="Green = Present · Red = Absent · Blue = Leave · Amber = Half Day"
        className="mb-16"
      >
        <div className="cal-head">
          {WEEKDAYS.map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="cal-grid">
          {cells.map((cell, i) =>
            cell === null ? (
              <div key={`blank-${i}`} className="cal-day empty" />
            ) : (
              <div
                key={cell.iso}
                className={[
                  'cal-day',
                  cell.weekend && 'weekend',
                  cell.isToday && 'today',
                  cell.record?.status === 'Present' && 'present',
                  cell.record?.status === 'Absent' && 'absent',
                  cell.record?.status === 'Leave' && 'leave',
                  cell.record?.status === 'Half Day' && 'half',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className="day-num">{cell.day}</span>
                {cell.record && !cell.weekend && (
                  <span className="day-status">{cell.record.status}</span>
                )}
              </div>
            )
          )}
        </div>
      </Card>

      {/* Table */}
      <Card title="Attendance History" subtitle={`${formatDate(myAttendance[0]?.date)} – ${formatDate(todayISO)}`}>
        <DataTable
          columns={[
            { key: 'date', label: 'Date', render: (r) => formatDate(r.date) },
            { key: 'checkIn', label: 'Check In', render: (r) => r.checkIn || '—' },
            { key: 'checkOut', label: 'Check Out', render: (r) => r.checkOut || '—' },
            { key: 'hours', label: 'Hours' },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
          ]}
          rows={[...myAttendance].reverse()}
          rowKey={(r) => r.date}
          emptyTitle="No attendance yet this month"
        />
      </Card>
    </>
  );
}

function toISO(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}