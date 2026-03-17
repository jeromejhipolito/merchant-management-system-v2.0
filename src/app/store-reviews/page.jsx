'use client'

import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import ActionMenu from '@/components/ui/ActionMenu'
import useList from '@/hooks/useList'
import { ENDPOINTS } from '@/lib/endpoints'

const badgeStyles = {
  'For Approval': 'bg-orange-50 text-orange-700',
  'for-approval': 'bg-orange-50 text-orange-700',
  'Pending': 'bg-warning-light text-[#92400E]',
  'pending': 'bg-warning-light text-[#92400E]',
  'Approved': 'bg-success-light text-[#166534]',
  'approved': 'bg-success-light text-[#166534]',
  'Rejected': 'bg-error-light text-[#991B1B]',
  'rejected': 'bg-error-light text-[#991B1B]',
}

export default function StoreReviewsPage() {
  const router = useRouter()
  const hasAccess = usePermissionGuard('review.viewAny')
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [statusFilter, setStatusFilter] = useQueryState('status', parseAsString.withDefault(''))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [perPage, setPerPage] = useQueryState('perPage', parseAsInteger.withDefault(5))

  const { data: apiData, meta, isLoading } = useList(ENDPOINTS.storeReviews.list, {
    params: {
      page,
      'page[size]': perPage,
      'filter[q]': search || undefined,
      'filter[status]': statusFilter || undefined
    }
  })

  if (!hasAccess) return null

  const filtered = apiData.filter((s) => {
    const merchantName = s.business_name || ''
    const matchSearch = !search || merchantName.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || (s.statusLabel ?? s.status_label ?? s.status ?? '').toLowerCase().replace(/\s+/g, '-') === statusFilter
    return matchSearch && matchStatus
  })

  const totalPages = meta?.last_page ?? 1

  return (
    <AppLayout breadcrumbs={['Operations', 'Store Info Review']}>
      <div className="max-w-[1400px]">
        <PageHeader title="Store Information Review" subtitle="Review and approve merchant store submissions" />

        <div className="bg-surface-base border border-neutral-200 rounded-xl px-4 py-3.5 flex items-center gap-2.5 mb-4 shadow-sm flex-wrap">
          <div className="relative flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search by business name..."
              value={search}
              onChange={(e) => setSearch(e.target.value || null)}
              className="w-[280px] h-9 bg-neutral-50 border border-neutral-200 rounded-lg pl-8 pr-3 text-[13px] text-neutral-800 placeholder-neutral-400 outline-none focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.1)] transition-all"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value || null)}
            className="h-9 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="for-approval">For Approval</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <div className="ml-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-action-light text-action">
              {meta?.total ?? filtered.length} submissions
            </span>
          </div>
        </div>

        <div className="bg-surface-base rounded-xl border border-neutral-200 shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-neutral-50 border-b border-neutral-200">
                  {['Enroll Date', 'Business Name', 'Registration No.', 'Status'].map((col) => (
                    <th key={col} className="text-left text-[10.5px] font-bold text-neutral-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap select-none">
                      {col}
                    </th>
                  ))}
                  <th className="w-16 text-center text-[10.5px] font-bold text-neutral-500 uppercase tracking-wide px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && !isLoading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-[13px] text-neutral-400">No submissions found</td>
                  </tr>
                ) : (
                  filtered.map((row) => {
                    const statusLabel = row.statusLabel ?? row.status_label ?? row.status ?? ''
                    return (
                      <tr key={row.id} className="border-b border-neutral-100 last:border-b-0 hover:bg-neutral-50 transition-colors cursor-pointer" onClick={() => router.push(`/store-reviews/${row.id}`)}>
                        <td className="px-4 py-[13px] text-[12.5px] text-neutral-500">{row.created_at ? new Date(row.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</td>
                        <td className="px-4 py-[13px] font-semibold text-neutral-900">{row.business_name || '—'}</td>
                        <td className="px-4 py-[13px]">
                          <span className="font-mono text-[12.5px] font-medium text-neutral-600">{row.registration_no || '—'}</span>
                        </td>
                        <td className="px-4 py-[13px]">
                          <span className={`inline-flex items-center px-2.5 py-[3px] rounded-full text-[11.5px] font-semibold ${badgeStyles[statusLabel] ?? 'bg-neutral-100 text-neutral-600'}`}>
                            {statusLabel}
                          </span>
                        </td>
                        <td className="px-4 py-[13px] text-center" onClick={(e) => e.stopPropagation()}>
                          <ActionMenu
                            items={[
                              {
                                label: 'View Details',
                                icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                                onClick: () => router.push(`/store-reviews/${row.id}`),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-4 py-3 border-t border-neutral-100">
            <div className="flex items-center gap-3">
              <span className="text-[11.5px] text-neutral-400">
                Showing {filtered.length} of {meta?.total ?? filtered.length}
              </span>
              <select
                value={perPage}
                onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1) }}
                className="h-[30px] bg-neutral-50 border border-neutral-200 rounded-md px-2 text-[12px] text-neutral-600 outline-none cursor-pointer"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="w-8 h-8 rounded-md flex items-center justify-center text-[12.5px] font-medium cursor-pointer transition-colors border bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-800 disabled:opacity-40"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-md flex items-center justify-center text-[12.5px] font-medium cursor-pointer transition-colors border ${
                    page === p
                      ? 'bg-action text-white border-action font-semibold'
                      : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-800'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="w-8 h-8 rounded-md flex items-center justify-center text-[12.5px] font-medium cursor-pointer transition-colors border bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100 hover:text-neutral-800 disabled:opacity-40"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
