import { useRef } from 'react'

export default function DataTable({ columns, rows: rawRows, onRowClick, emptyState, loading }) {
  const rows = Array.isArray(rawRows) ? rawRows : []
  const hasLoaded = useRef(false)
  if (!loading) hasLoaded.current = true

  const showSkeleton = loading && rows.length === 0 && !hasLoaded.current
  const showEmpty = !loading && rows.length === 0 && hasLoaded.current

  return (
    <div className="bg-surface-base rounded-lg border border-neutral-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-neutral-200">
              {columns.map((col, i) => (
                <th
                  key={i}
                  className="text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider px-4 py-3 bg-neutral-50/60 whitespace-nowrap"
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {showSkeleton && (
              Array.from({ length: 5 }).map((_, ri) => (
                <tr key={`skeleton-${ri}`} className="border-b border-neutral-100 last:border-b-0">
                  {columns.map((col, ci) => (
                    <td key={ci} className="px-4 py-3">
                      <div className="h-4 bg-neutral-200 rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            )}
            {!loading && rows.map((row, ri) => (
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
            {showEmpty && (
              <tr>
                <td colSpan={columns.length}>
                  {emptyState || (
                    <div className="px-4 py-12 text-center">
                      <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-2">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-400">
                          <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                      <div className="text-[13px] font-medium text-neutral-500">No results found</div>
                      <div className="text-[12px] text-neutral-400 mt-0.5">Try adjusting your search or filters</div>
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
