/* ============================================================
   DAYFLOW — MOCK DATA (frontend demo only)
   ------------------------------------------------------------
   ⚠️  ALL DATA IN THIS FILE IS FAKE DEMO DATA.
   When the real backend is ready, each exported value here gets
   replaced by an API call — components will NOT need to change,
   because they only read from these exports.
   ============================================================ */

/* ------------------------------------------------------------
   Small helpers used across the app
------------------------------------------------------------ */

/** Format a number as Indian Rupees, e.g. 85000 -> "₹85,000" */
export function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

/** Format "2026-08-22" -> "22 Aug 2026" */
export function formatDate(isoString) {
  const d = new Date(isoString + (isoString.length === 10 ? 'T00:00:00' : ''));
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Local date as "YYYY-MM-DD" string */
export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Convert "09:12" & "18:05" into "8h 53m" */
export function hoursBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return '—';
  const [inH, inM] = checkIn.split(':').map(Number);
  const [outH, outM] = checkOut.split(':').map(Number);
  let mins = outH * 60 + outM - (inH * 60 + inM);
  if (mins < 0) mins = 0;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/**
 * Deterministic pseudo-random number in [0,1) from an integer seed.
 * Used so generated demo data looks random BUT stays stable
 * between re-renders (no flickering numbers).
 */
function seededRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/* ------------------------------------------------------------
   Departments & Employees
------------------------------------------------------------ */

export const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Marketing',
  'Finance',
  'Human Resources',
];

export const employees = [
  {
    id: 1,
    employeeId: 'EMP001',
    firstName: 'Aarav',
    lastName: 'Sharma',
    email: 'aarav.sharma@dayflow.io',
    phone: '+91 98765 43210',
    department: 'Engineering',
    jobTitle: 'Software Engineer',
    joiningDate: '2023-06-12',
    employmentType: 'Full-time',
    manager: 'Priya Nair',
    status: 'Active',
    gender: 'Male',
    address: '221B Lakeview Apartments, Bangalore, KA 560001',
    salary: { basic: 62000, allowances: 28000, deductions: 11200 },
    leaveBalance: { total: 24, used: 6 },
    performance: 92,
  },
  {
    id: 2,
    employeeId: 'EMP002',
    firstName: 'Ananya',
    lastName: 'Rao',
    email: 'ananya.rao@dayflow.io',
    phone: '+91 98123 45670',
    department: 'Design',
    jobTitle: 'Senior Product Designer',
    joiningDate: '2022-11-01',
    employmentType: 'Full-time',
    manager: 'Priya Nair',
    status: 'Active',
    gender: 'Female',
    address: '14 Palm Grove Road, Mumbai, MH 400050',
    salary: { basic: 58000, allowances: 24000, deductions: 10400 },
    leaveBalance: { total: 24, used: 4 },
    performance: 88,
  },
  {
    id: 3,
    employeeId: 'EMP003',
    firstName: 'Rahul',
    lastName: 'Mehta',
    email: 'rahul.mehta@dayflow.io',
    phone: '+91 99887 76655',
    department: 'Marketing',
    jobTitle: 'Marketing Specialist',
    joiningDate: '2024-02-19',
    employmentType: 'Full-time',
    manager: 'Sneha Iyer',
    status: 'Active',
    gender: 'Male',
    address: '77 Green Park Extension, Delhi, DL 110016',
    salary: { basic: 48000, allowances: 18000, deductions: 8200 },
    leaveBalance: { total: 24, used: 9 },
    performance: 76,
  },
  {
    id: 4,
    employeeId: 'EMP004',
    firstName: 'Priya',
    lastName: 'Nair',
    email: 'priya.nair@dayflow.io',
    phone: '+91 98450 12345',
    department: 'Human Resources',
    jobTitle: 'HR Manager',
    joiningDate: '2021-08-09',
    employmentType: 'Full-time',
    manager: '—',
    status: 'Active',
    gender: 'Female',
    address: '9 Rose Villa, Pune, MH 411001',
    salary: { basic: 72000, allowances: 30000, deductions: 13800 },
    leaveBalance: { total: 24, used: 3 },
    performance: 90,
  },
  {
    id: 5,
    employeeId: 'EMP005',
    firstName: 'Arjun',
    lastName: 'Kumar',
    email: 'arjun.kumar@dayflow.io',
    phone: '+91 90080 70605',
    department: 'Engineering',
    jobTitle: 'Backend Engineer',
    joiningDate: '2023-09-25',
    employmentType: 'Full-time',
    manager: 'Priya Nair',
    status: 'On Leave',
    gender: 'Male',
    address: '5 Lakeside Enclave, Hyderabad, TS 500032',
    salary: { basic: 60000, allowances: 26000, deductions: 10800 },
    leaveBalance: { total: 24, used: 8 },
    performance: 84,
  },
  {
    id: 6,
    employeeId: 'EMP006',
    firstName: 'Sneha',
    lastName: 'Iyer',
    email: 'sneha.iyer@dayflow.io',
    phone: '+91 97400 11223',
    department: 'Finance',
    jobTitle: 'Finance Lead',
    joiningDate: '2022-03-14',
    employmentType: 'Full-time',
    manager: '—',
    status: 'Active',
    gender: 'Female',
    address: '31 Marina Drive, Chennai, TN 600018',
    salary: { basic: 68000, allowances: 27000, deductions: 12600 },
    leaveBalance: { total: 24, used: 5 },
    performance: 87,
  },
];

/** The logged-in employee shown in the Employee demo */
export const CURRENT_EMPLOYEE_ID = 'EMP001';
export const currentEmployee =
  employees.find((e) => e.employeeId === CURRENT_EMPLOYEE_ID) || employees[0];

/** The logged-in HR/Admin persona shown in the Admin demo */
export const hrUser = {
  name: 'Priya Nair',
  role: 'HR Manager',
  email: 'priya.nair@dayflow.io',
};

/* ------------------------------------------------------------
   ATTENDANCE — current employee, current month
   Generated deterministically up to today's date.
------------------------------------------------------------ */

function buildMonthAttendance(employeeId) {
  const records = [];
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= Math.min(today.getDate(), daysInMonth); day++) {
    const date = new Date(year, month, day);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue; // skip weekends

    const roll = seededRandom(day * 13 + employeeId.length);
    let status, checkIn = null, checkOut = null;

    if (roll < 0.07) {
      status = 'Absent';
    } else if (roll < 0.13) {
      status = 'Leave';
    } else if (roll < 0.19) {
      status = 'Half Day';
      checkIn = '09:4' + Math.floor(seededRandom(day * 7) * 9);
      checkOut = '13:30';
    } else {
      status = 'Present';
      const inMin = 9 * 60 + Math.floor(seededRandom(day * 3) * 35); // 09:00–09:34
      checkIn = `${String(Math.floor(inMin / 60)).padStart(2, '0')}:${String(inMin % 60).padStart(2, '0')}`;
      const outMin = 18 * 60 + Math.floor(seededRandom(day * 5) * 75); // 18:00–19:14
      checkOut = `${String(Math.floor(outMin / 60)).padStart(2, '0')}:${String(outMin % 60).padStart(2, '0')}`;
    }

    records.push({
      employeeId,
      date: toISODate(date),
      checkIn,
      checkOut,
      hours: hoursBetween(checkIn, checkOut),
      status,
      late: status === 'Present' && checkIn > '09:30',
    });
  }
  return records;
}

export const myAttendance = buildMonthAttendance(CURRENT_EMPLOYEE_ID);

/** Summary counts for the current month */
export const myAttendanceSummary = {
  present: myAttendance.filter((r) => r.status === 'Present').length,
  absent: myAttendance.filter((r) => r.status === 'Absent').length,
  leave: myAttendance.filter((r) => r.status === 'Leave').length,
  halfDay: myAttendance.filter((r) => r.status === 'Half Day').length,
  late: myAttendance.filter((r) => r.late).length,
};

/** Today's record for the logged-in employee (may be undefined) */
export const todayRecord =
  myAttendance.find((r) => r.date === toISODate(new Date())) || null;

/** Per-week present counts for the current month (weekly summary cards) */
export const weeklySummary = (() => {
  const weeks = [];
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  let weekNum = 1;
  let cursor = new Date(firstDay);

  while (cursor.getMonth() === today.getMonth() && cursor <= today) {
    const weekEnd = new Date(cursor);
    weekEnd.setDate(cursor.getDate() + (6 - ((cursor.getDay() + 6) % 7))); // next Sunday
    const count = myAttendance.filter((r) => {
      const d = new Date(r.date + 'T00:00:00');
      return d >= cursor && d <= weekEnd && r.status === 'Present';
    }).length;
    weeks.push({ label: `Week ${weekNum}`, present: count });
    weekNum += 1;
    cursor = new Date(weekEnd);
    cursor.setDate(cursor.getDate() + 1);
  }
  return weeks;
})();

/* ------------------------------------------------------------
   ATTENDANCE — all employees (admin view), last 7 days
------------------------------------------------------------ */

export const adminAttendance = (() => {
  const rows = [];
  const today = new Date();
  for (let back = 6; back >= 0; back--) {
    const date = new Date(today);
    date.setDate(today.getDate() - back);
    const dow = date.getDay();
    if (dow === 0 || dow === 6) continue;

    employees.forEach((emp, idx) => {
      const roll = seededRandom(date.getDate() * 31 + idx * 17);
      let status, checkIn = null, checkOut = null;
      if (emp.status === 'On Leave' && back < 3) {
        status = 'Leave';
      } else if (roll < 0.06) {
        status = 'Absent';
      } else if (roll < 0.12) {
        status = 'Leave';
      } else if (roll < 0.2) {
        status = 'Half Day';
        checkIn = '09:45';
        checkOut = '13:45';
      } else {
        status = 'Present';
        const lateRoll = seededRandom(date.getDate() * 11 + idx * 29);
        checkIn = lateRoll > 0.75 ? '09:52' : ['09:02', '09:10', '09:18', '09:26'][idx % 4];
        checkOut = ['18:20', '18:35', '18:48', '19:05'][idx % 4];
      }
      rows.push({
        employeeId: emp.employeeId,
        name: `${emp.firstName} ${emp.lastName}`,
        department: emp.department,
        date: toISODate(date),
        checkIn,
        checkOut,
        hours: hoursBetween(checkIn, checkOut),
        status,
      });
    });
  }
  return rows;
})();

/** Today-at-a-glance stats for the admin dashboard */
export const adminTodayStats = {
  totalEmployees: employees.length,
  presentToday: adminAttendance.filter(
    (r) => r.date === toISODate(new Date()) && r.status === 'Present'
  ).length,
  onLeaveToday: adminAttendance.filter(
    (r) => r.date === toISODate(new Date()) && r.status === 'Leave'
  ).length,
  lateToday: adminAttendance.filter(
    (r) => r.date === toISODate(new Date()) && r.checkIn > '09:30'
  ).length,
};

/* ------------------------------------------------------------
   LEAVE REQUESTS
------------------------------------------------------------ */

export const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Unpaid Leave'];

export const myLeaveRequests = [
  {
    id: 'LV-101',
    employeeId: CURRENT_EMPLOYEE_ID,
    type: 'Casual Leave',
    startDate: '2026-08-03',
    endDate: '2026-08-04',
    days: 2,
    reason: 'Family event out of town.',
    status: 'Approved',
    appliedOn: '2026-07-28',
  },
  {
    id: 'LV-102',
    employeeId: CURRENT_EMPLOYEE_ID,
    type: 'Sick Leave',
    startDate: '2026-07-14',
    endDate: '2026-07-14',
    days: 1,
    reason: 'Fever and cold, consulted doctor.',
    status: 'Approved',
    appliedOn: '2026-07-14',
  },
  {
    id: 'LV-103',
    employeeId: CURRENT_EMPLOYEE_ID,
    type: 'Earned Leave',
    startDate: '2026-09-07',
    endDate: '2026-09-11',
    days: 5,
    reason: 'Planned vacation with family.',
    status: 'Pending',
    appliedOn: '2026-08-18',
  },
  {
    id: 'LV-104',
    employeeId: CURRENT_EMPLOYEE_ID,
    type: 'Casual Leave',
    startDate: '2026-06-22',
    endDate: '2026-06-22',
    days: 1,
    reason: 'Personal errand at bank.',
    status: 'Rejected',
    appliedOn: '2026-06-20',
  },
];

export const allLeaveRequests = [
  ...myLeaveRequests.map((l) => ({
    ...l,
    name: `${currentEmployee.firstName} ${currentEmployee.lastName}`,
    department: currentEmployee.department,
  })),
  {
    id: 'LV-105',
    employeeId: 'EMP005',
    name: 'Arjun Kumar',
    department: 'Engineering',
    type: 'Sick Leave',
    startDate: '2026-08-20',
    endDate: '2026-08-24',
    days: 3,
    reason: 'Viral infection, doctor advised rest.',
    status: 'Pending',
    appliedOn: '2026-08-19',
  },
  {
    id: 'LV-106',
    employeeId: 'EMP002',
    name: 'Ananya Rao',
    department: 'Design',
    type: 'Earned Leave',
    startDate: '2026-09-02',
    endDate: '2026-09-04',
    days: 3,
    reason: 'Trip planned with friends.',
    status: 'Pending',
    appliedOn: '2026-08-17',
  },
  {
    id: 'LV-107',
    employeeId: 'EMP003',
    name: 'Rahul Mehta',
    department: 'Marketing',
    type: 'Unpaid Leave',
    startDate: '2026-08-27',
    endDate: '2026-08-28',
    days: 2,
    reason: 'Relocation paperwork.',
    status: 'Pending',
    appliedOn: '2026-08-16',
  },
  {
    id: 'LV-108',
    employeeId: 'EMP006',
    name: 'Sneha Iyer',
    department: 'Finance',
    type: 'Casual Leave',
    startDate: '2026-08-10',
    endDate: '2026-08-11',
    days: 2,
    reason: 'Auditor meeting assistance at branch office.',
    status: 'Approved',
    appliedOn: '2026-08-05',
  },
];

/** Leave summary for the logged-in employee */
export const myLeaveSummary = {
  total: currentEmployee.leaveBalance.total,
  used: currentEmployee.leaveBalance.used,
  remaining: currentEmployee.leaveBalance.total - currentEmployee.leaveBalance.used,
  pending: myLeaveRequests.filter((l) => l.status === 'Pending').length,
};

/* ------------------------------------------------------------
   PAYROLL
------------------------------------------------------------ */

const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function lastMonths(count) {
  const out = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(`${MONTH_LABELS[d.getMonth()]} ${d.getFullYear()}`);
  }
  return out;
}

/** Payslip history for the logged-in employee (last 6 months) */
export const myPayslips = lastMonths(6).map((month, i) => {
  const s = currentEmployee.salary;
  const bonus = i === 5 ? 15000 : 0; // most recent month has a small bonus
  const net = s.basic + s.allowances + bonus - s.deductions;
  return {
    id: `PS-${1000 + i}`,
    month,
    basic: s.basic,
    allowances: s.allowances + bonus,
    deductions: s.deductions,
    net,
    status: 'Paid',
    paidOn: `01 ${month}`,
  };
});

/** Company-wide payroll rows (admin view) */
export const payrollRows = employees.map((emp, i) => ({
  id: emp.id,
  employeeId: emp.employeeId,
  name: `${emp.firstName} ${emp.lastName}`,
  department: emp.department,
  basic: emp.salary.basic,
  allowances: emp.salary.allowances,
  deductions: emp.salary.deductions,
  net: emp.salary.basic + emp.salary.allowances - emp.salary.deductions,
  status: i === 2 ? 'Pending' : 'Paid',
}));

export const payrollStats = {
  totalPayroll: payrollRows.reduce((sum, r) => sum + r.net, 0),
  averageSalary: Math.round(
    payrollRows.reduce((sum, r) => sum + r.net, 0) / payrollRows.length
  ),
  highestSalary: Math.max(...payrollRows.map((r) => r.net)),
  pendingCount: payrollRows.filter((r) => r.status === 'Pending').length,
};

/* ------------------------------------------------------------
   DASHBOARD EXTRAS
------------------------------------------------------------ */

export const recentActivity = [
  { icon: 'check-in', color: 'success', text: 'Checked in at 9:12 AM', time: 'Today, 9:12 AM' },
  { icon: 'leave', color: 'info', text: 'Leave request approved (Casual, 2 days)', time: 'Yesterday' },
  { icon: 'profile', color: 'purple', text: 'Profile updated — phone number changed', time: '2 days ago' },
  { icon: 'salary', color: 'warning', text: 'Salary credited for July 2026', time: '1 Aug 2026' },
  { icon: 'check-out', color: 'neutral', text: 'Checked out at 6:41 PM', time: 'Yesterday, 6:41 PM' },
];

export const upcomingItems = [
  {
    kind: 'leave',
    day: '07',
    month: 'SEP',
    title: 'Earned Leave starts (5 days)',
    sub: 'Status: Pending approval',
  },
  {
    kind: 'payroll',
    day: '01',
    month: 'SEP',
    title: 'Next payroll date',
    sub: 'Salary for August 2026',
  },
  {
    kind: 'meeting',
    day: '26',
    month: 'AUG',
    title: 'Q3 planning sync with team',
    sub: '11:00 AM – 12:00 PM · Meeting Room B',
  },
];

/** Monthly attendance overview for the admin chart (Jan → current month) */
export const attendanceOverview = (() => {
  const now = new Date();
  const months = [];
  for (let m = 0; m <= now.getMonth(); m++) {
    const base = 120 + Math.round(seededRandom(m * 9 + 1) * 40);
    months.push({
      month: MONTH_LABELS[m],
      onTime: base,
      late: Math.round(base * (0.08 + seededRandom(m * 5) * 0.1)),
      absent: Math.round(base * (0.03 + seededRandom(m * 7) * 0.05)),
    });
  }
  return months;
})();

/** Gender split for the donut chart */
export const genderDistribution = [
  { label: 'Male', value: employees.filter((e) => e.gender === 'Male').length, color: '#4f46e5' },
  { label: 'Female', value: employees.filter((e) => e.gender === 'Female').length, color: '#f59e0b' },
];

/** Employees per department for the admin dashboard bars */
export const departmentDistribution = DEPARTMENTS.map((dept) => ({
  department: dept,
  count: employees.filter((e) => e.department === dept).length,
}));

/** Top performers (sorted by performance score) */
export const topPerformers = [...employees]
  .sort((a, b) => b.performance - a.performance)
  .slice(0, 4)
  .map((e) => ({
    name: `${e.firstName} ${e.lastName}`,
    role: e.jobTitle,
    score: e.performance,
  }));

/** Pending leave count (used for sidebar badge + admin stats) */
export const pendingLeaveCount = allLeaveRequests.filter(
  (l) => l.status === 'Pending'
).length;

/** Simple greeting based on the hour */
export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}