/* ============================================================
   STAT CARD — the small metric cards on dashboards
   Usage:
     <StatCard label="Total Employees" value="24" icon={<UsersIcon />}
               tone="accent" trend="up" trendLabel="+12% this month" />
   Tones: accent | success | warning | danger | info | purple
   ============================================================ */

const TONES = {
  accent: { bg: '#eef2ff', color: '#4f46e5' },
  success: { bg: '#ecfdf3', color: '#12b76a' },
  warning: { bg: '#fffaeb', color: '#dc6803' },
  danger: { bg: '#fef3f2', color: '#d92d20' },
  info: { bg: '#f0f9ff', color: '#0e7090' },
  purple: { bg: '#f4f3ff', color: '#7c3aed' },
};

export default function StatCard({
  label,
  value,
  icon,
  tone = 'accent',
  trend,
  trendLabel,
}) {
  const t = TONES[tone] || TONES.accent;

  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" style={{ backgroundColor: t.bg, color: t.color }}>
          {icon}
        </span>
      </div>
      <div className="stat-value mono-num">{value}</div>
      {(trend || trendLabel) && (
        <div className="stat-foot">
          {trend && (
            <span className={trend === 'up' ? 'trend-up' : 'trend-down'}>
              {trend === 'up' ? '▲' : '▼'} {trend}
            </span>
          )}
          {trendLabel && <span>{trendLabel}</span>}
        </div>
      )}
    </article>
  );
}