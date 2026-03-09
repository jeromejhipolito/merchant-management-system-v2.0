'use client'

import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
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
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [statusFilter, setStatusFilter] = useQueryState('status', parseAsString.withDefault(''))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

  const { data: apiData, meta, isLoading } = useList(ENDPOINTS.storeReviews.list, {
    params: {
      page,
      'filter[q]': search || undefined,
      'filter[status]': statusFilter || undefined
    }
  })

  const filtered = apiData.filter((s) => {
    const matchSearch = !search || (s.businessName || s.business_name || '').toLowerCase().includes(search.toLowerCase())
    const matchStatus = !statusFilter || (s.statusLabel ?? s.status_label ?? s.status ?? '').toLowerCase().replace(' ', '-') === statusFilter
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

          <button className="h-9 px-3.5 flex items-center gap-1.5 border border-neutral-200 rounded-lg text-[13px] font-medium text-neutral-600 bg-transparent hover:bg-neutral-50 hover:border-neutral-300 hover:text-neutral-800 transition-colors cursor-pointer">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
            Date Range
          </button>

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
                  <th className="w-10 text-center px-4 py-3">
                    <input type="checkbox" className="w-4 h-4 border border-neutral-300 rounded cursor-pointer accent-action" />
                  </th>
                  {['Enroll Date', 'Business Name', 'Registration No.', 'Status'].map((col) => (
                    <th key={col} className="text-left text-[10.5px] font-bold text-neutral-500 uppercase tracking-wide px-4 py-3 whitespace-nowrap cursor-pointer hover:text-neutral-700 select-none">
                      {col}
                      <span className="inline-flex flex-col ml-1 align-middle">
                        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-300"><polyline points="18 15 12 9 6 15" /></svg>
                        <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-300"><polyline points="6 9 12 15 18 9" /></svg>
                      </span>
                    </th>
                  ))}
                  <th className="w-16 text-center text-[10.5px] font-bold text-neutral-500 uppercase tracking-wide px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && !isLoading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-[13px] text-neutral-400">No submissions found</td>
                  </tr>
                ) : (
                  filtered.map((row) => {
                    const statusLabel = row.statusLabel ?? row.status_label ?? row.status ?? ''
                    return (
                      <tr key={row.id} className="border-b border-neutral-100 last:border-b-0 hover:bg-neutral-50 transition-colors">
                        <td className="text-center px-4 py-[13px]">
                          <input type="checkbox" className="w-4 h-4 border border-neutral-300 rounded cursor-pointer accent-action" />
                        </td>
                        <td className="px-4 py-[13px] text-[12.5px] text-neutral-500">{row.enrollDate ?? row.enroll_date ?? '—'}</td>
                        <td className="px-4 py-[13px] font-semibold text-neutral-900">{row.businessName ?? row.business_name ?? '—'}</td>
                        <td className="px-4 py-[13px]">
                          <span className="font-mono text-[12.5px] font-medium text-neutral-600">{row.regNo ?? row.registration_number ?? '—'}</span>
                        </td>
                        <td className="px-4 py-[13px]">
                          <span className={`inline-flex items-center px-2.5 py-[3px] rounded-full text-[11.5px] font-semibold ${badgeStyles[statusLabel] ?? 'bg-neutral-100 text-neutral-600'}`}>
                            {statusLabel}
                          </span>
                        </td>
                        <td className="px-4 py-[13px] text-center">
                          <ActionMenu
                            items={[
                              {
                                label: 'View Details',
                                icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                                onClick: () => {},
                              },
                              {
                                label: 'Approve',
                                icon: <><circle cx="12" cy="12" r="10" /><polyline points="9 11 12 14 22 4" /></>,
                                onClick: () => {},
                              },
                              {
                                label: 'Reject',
                                icon: <><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></>,
                                onClick: () => {},
                                danger: true,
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
              <select className="h-[30px] bg-neutral-50 border border-neutral-200 rounded-md px-2 text-[12px] text-neutral-600 outline-none cursor-pointer">
                <option>5 per page</option>
                <option>10 per page</option>
                <option>25 per page</option>
                <option>50 per page</option>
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
