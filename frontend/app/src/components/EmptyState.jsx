/* ============================================================
   EMPTY STATE — friendly message when a list/table has no data
   Usage:
     <EmptyState icon={<InboxIcon />} title="No requests yet"
                 description="..." action={<Button>Apply</Button>} />
   ============================================================ */

export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-icon">{icon}</div>}
      <p className="empty-title">{title}</p>
      {description && <p className="empty-desc">{description}</p>}
      {action}
    </div>
  );
}