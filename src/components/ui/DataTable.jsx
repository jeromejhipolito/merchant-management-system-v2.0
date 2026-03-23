import { useRef } from 'react'

export default function DataTable({ columns, rows: rawRows, onRowClick, emptyState, loading, validating, sort, onSort }) {
  const rows = Array.isArray(rawRows) ? rawRows : []
  const hasLoaded = useRef(false)
  if (!loading) hasLoaded.current = true

  const isBusy = loading || validating
  const showSkeleton = isBusy && rows.length === 0 && !hasLoaded.current
  const showEmpty = !isBusy && rows.length === 0 && hasLoaded.current
  const isRefetching = isBusy && hasLoaded.current && !showSkeleton

  return (
    <div className="bg-surface-base rounded-lg border border-neutral-200 overflow-hidden relative">
      {isRefetching && (
        <div className='absolute inset-0 bg-white/60 z-10 flex items-center justify-center pointer-events-none'>
          <div className='w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin' />
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-neutral-200">
              {columns.map((col, i) => {
                const isSortable = col.sortKey && onSort
                const isActive = sort === col.sortKey || sort === `-${col.sortKey}`
                const isDesc = sort === `-${col.sortKey}`
                return (
                  <th
                    key={i}
                    className={`text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider px-4 py-3 bg-neutral-50/60 whitespace-nowrap ${isSortable ? 'cursor-pointer select-none hover:text-neutral-600 transition-colors' : ''}`}
                    style={col.width ? { width: col.width } : undefined}
                    onClick={isSortable ? () => {
                      if (!isActive) onSort(col.sortKey)
                      else if (!isDesc) onSort(`-${col.sortKey}`)
                      else onSort('')
                    } : undefined}
                  >
                    <span className='inline-flex items-center gap-1'>
                      {col.header}
                      {isSortable && (
                        <span className={`inline-flex flex-col ${isActive ? 'text-action' : 'text-neutral-300'}`}>
                          <svg width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='3' className={isActive && !isDesc ? 'text-action' : ''}>
                            <polyline points='6 15 12 9 18 15' />
                          </svg>
                          <svg width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='3' className={isActive && isDesc ? 'text-action' : ''} style={{ marginTop: -2 }}>
                            <polyline points='6 9 12 15 18 9' />
                          </svg>
                        </span>
                      )}
                    </span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {showSkeleton && (
              Array.from({ length: 5 }).map((_, ri) => (
                <tr key={`skeleton-${ri}`} className="border-b border-neutral-100 last:border-b-0">
                  {columns.map((col, ci) => {
                    const widths = [75, 60, 85, 70, 90]
                    return (
                      <td key={ci} className="px-4 py-3">
                        <div className="h-4 bg-neutral-200 rounded animate-pulse" style={{ width: `${widths[(ri + ci) % widths.length]}%` }} />
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
            {rows.length > 0 && rows.map((row, ri) => (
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
