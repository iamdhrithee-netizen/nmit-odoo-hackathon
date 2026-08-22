/* ============================================================
   CARD — white rounded container with optional header
   Usage:
     <Card title="Recent Activity" subtitle="Last 7 days">
       ...content...
     </Card>
   Pass `action` to render a button/link on the right of the header.
   ============================================================ */

export default function Card({
  title,
  subtitle,
  action,
  children,
  className = '',
  bodyClassName = '',
}) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card-header">
          <div>
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-sub">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={`card-body ${bodyClassName}`}>{children}</div>
    </section>
  );
}