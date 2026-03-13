export default function DataTable({ columns, rows: rawRows, onRowClick, emptyState }) {
  const rows = Array.isArray(rawRows) ? rawRows : []
  return (
    <div className="bg-surface-base rounded-lg border border-neutral-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-neutral-200">
              {columns.map((col, i) => (
                <th
                  key={i}
                  className="text-left text-[10px] font-semibold text-neutral-400 uppercase tracking-wider px-4 py-3 bg-neutral-50/60 whitespace-nowrap"
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr
                key={ri}
                onClick={() => onRowClick?.(row, ri)}
                className={`border-b border-neutral-100 last:border-b-0 transition-colors ${
                  onRowClick ? 'cursor-pointer hover:bg-brand-50/40' : 'hover:bg-neutral-50/60'
                }`}
              >
                {columns.map((col, ci) => (
                  <td key={ci} className="px-4 py-3 text-[13px] text-neutral-700 whitespace-nowrap">
                    {col.render ? col.render(row, ri) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length}>
                  {emptyState || (
                    <div className="px-4 py-12 text-center text-[13px] text-neutral-400">
                      No data found
                    </div>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
