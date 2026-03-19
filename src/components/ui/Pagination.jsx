'use client'

export default function Pagination({ page = 1, totalPages = 1, total = 0, perPage = 10, onPageChange }) {
  const start = total === 0 ? 0 : (page - 1) * perPage + 1
  const end = Math.min(page * perPage, total)

  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...')
    }
  }

  return (
    <div className="flex items-center justify-between px-5 py-4 border-t border-neutral-200">
      <div className="text-[12px] text-neutral-400">
        Showing <span className="font-semibold text-neutral-600">{start}–{end}</span> of{' '}
        <span className="font-semibold text-neutral-600">{total}</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          aria-label="Previous page"
          onClick={() => onPageChange?.(page - 1)}
          disabled={page <= 1}
          className="w-8 h-8 rounded-md border border-neutral-200 bg-surface-base text-neutral-400 flex items-center justify-center cursor-pointer transition-colors hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="w-8 h-8 flex items-center justify-center text-[12px] text-neutral-400">...</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange?.(p)}
              className={`w-8 h-8 rounded-md text-[12px] font-semibold flex items-center justify-center cursor-pointer transition-colors ${
                p === page
                  ? 'bg-action text-white border border-action'
                  : 'border border-neutral-200 bg-surface-base text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          aria-label="Next page"
          onClick={() => onPageChange?.(page + 1)}
          disabled={page >= totalPages}
          className="w-8 h-8 rounded-md border border-neutral-200 bg-surface-base text-neutral-400 flex items-center justify-center cursor-pointer transition-colors hover:bg-neutral-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6" /></svg>
        </button>
      </div>
    </div>
  )
}
