/* ============================================================
   DATA TABLE — one reusable table for every list in the app
   Usage:
     <DataTable
       columns={[
         { key: 'name', label: 'Name', render: (row) => <b>{row.name}</b> },
         { key: 'status', label: 'Status' },
       ]}
       rows={myRows}
       rowKey={(row) => row.id}
       emptyTitle="No records found"
     />
   - `render` is optional; without it the raw value is shown.
   - Pass onRowClick to make rows clickable.
   ============================================================ */

import EmptyState from './EmptyState';
import { AlertCircleIcon } from './Icons';

export default function DataTable({
  columns,
  rows,
  rowKey,
  onRowClick,
  emptyTitle = 'Nothing here yet',
  emptyDescription = 'Records will appear here once available.',
}) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" style={col.align ? { textAlign: col.align } : undefined}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        {rows.length === 0 ? (
          <tbody>
            <tr>
              <td colSpan={columns.length}>
                <EmptyState
                  icon={<AlertCircleIcon size={22} />}
                  title={emptyTitle}
                  description={emptyDescription}
                />
              </td>
            </tr>
          </tbody>
        ) : (
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={rowKey ? rowKey(row) : index}
                className={onRowClick ? 'row-click' : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    style={col.align ? { textAlign: col.align } : undefined}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        )}
      </table>
    </div>
  );
}