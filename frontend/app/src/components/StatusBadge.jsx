/* ============================================================
   STATUS BADGE — maps any status text to a colored pill
   Usage: <StatusBadge status="Approved" />
   ============================================================ */

const STATUS_MAP = {
  // green
  present: 'success',
  approved: 'success',
  paid: 'success',
  active: 'success',
  completed: 'success',
  // amber
  pending: 'warning',
  'half day': 'warning',
  late: 'warning',
  'on leave': 'warning',
  // red
  absent: 'danger',
  rejected: 'danger',
  inactive: 'danger',
  // blue
  leave: 'info',
  processing: 'info',
};

export default function StatusBadge({ status }) {
  const tone = STATUS_MAP[String(status).toLowerCase()] || 'neutral';
  return <span className={`badge badge-${tone}`}>{status}</span>;
}