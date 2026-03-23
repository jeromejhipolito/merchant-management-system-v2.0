'use client'

import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import Skeleton from '@/components/ui/Skeleton'
import Pagination from '@/components/ui/Pagination'
import useList from '@/hooks/useList'
import useDebouncedValue from '@/hooks/useDebouncedValue'
import { ENDPOINTS } from '@/lib/endpoints'
import AsyncFilterSelect from '@/components/ui/AsyncFilterSelect'

function StarRating ({ rating, size = 13 }) {
  return (
    <div className='flex items-center gap-0.5'>
      {[1, 2, 3, 4, 5].map(star => (
        <svg key={star} width={size} height={size} viewBox='0 0 24 24' fill={star <= rating ? '#F59E0B' : 'none'} stroke={star <= rating ? '#F59E0B' : '#D1D5DB'} strokeWidth='1.5'>
          <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />
        </svg>
      ))}
      <span className='ml-1 text-[12px] font-semibold text-neutral-600'>{Number(rating).toFixed(1)}</span>
    </div>
  )
}

function ReviewSkeleton () {
  return (
    <div className='space-y-3 p-4'>
      {[...Array(5)].map((_, i) => (
        <div key={i} className='flex items-center gap-4 py-3'>
          <Skeleton width={120} height={14} />
          <Skeleton width={160} height={14} />
          <Skeleton width={100} height={14} />
          <Skeleton width={80} height={22} rounded='rounded-full' />
          <Skeleton width={60} height={14} />
        </div>
      ))}
    </div>
  )
}

const defaultKpis = [
  {
    label: 'Total Reviews',
    value: '—',
    color: 'blue',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' /></svg>
  },
  {
    label: 'Average Rating',
    value: '—',
    color: 'amber',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' /></svg>
  },
  {
    label: 'With Media',
    value: '—',
    color: 'green',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><rect x='3' y='3' width='18' height='18' rx='2' ry='2' /><circle cx='8.5' cy='8.5' r='1.5' /><polyline points='21 15 16 10 5 21' /></svg>
  },
  {
    label: 'Anonymous',
    value: '—',
    color: 'neutral',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' /><circle cx='12' cy='7' r='4' /></svg>
  }
]

export default function StoreReviewsPage () {
  const router = useRouter()
  const hasAccess = usePermissionGuard('review.viewAny')
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [ratingFilter, setRatingFilter] = useQueryState('rating', parseAsString.withDefault(''))
  const [merchantFilter, setMerchantFilter] = useQueryState('merchant', parseAsString.withDefault(''))
  const [statusFilter, setStatusFilter] = useQueryState('status', parseAsString.withDefault(''))
  const [dateFrom, setDateFrom] = useQueryState('from', parseAsString.withDefault(''))
  const [dateTo, setDateTo] = useQueryState('to', parseAsString.withDefault(''))
  const [sortBy, setSortBy] = useQueryState('sort', parseAsString.withDefault(''))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const debouncedSearch = useDebouncedValue(search, 300)

  const { data, meta, isLoading } = useList(ENDPOINTS.storeReviews.list, {
    params: {
      page,
      sort: sortBy || '-created_at',
      'filter[q]': debouncedSearch || undefined,
      'filter[ratings]': ratingFilter || undefined,
      'filter[merchant_id]': merchantFilter || undefined,
      'filter[status]': statusFilter || undefined,
      'filter[created_at_range]': (dateFrom && dateTo) ? `${dateFrom},${dateTo}` : undefined,
      include: 'customer,merchant'
    }
  })

  if (!hasAccess) return null

  const activeFilterCount = [search, ratingFilter, merchantFilter, statusFilter, dateFrom && dateTo ? 'date' : '', sortBy].filter(Boolean).length
  const total = meta?.total || 0
  const reviews = data || []
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + Number(r.ratings || 0), 0) / reviews.length).toFixed(1)
    : '—'
  const withPhotos = reviews.filter(r => r.meta?.media?.store_reviews?.length > 0).length
  const anonymous = reviews.filter(r => r.is_write_anonymously).length

  const kpis = [
    { ...defaultKpis[0], value: String(meta?.total || total || 0) },
    { ...defaultKpis[1], value: avgRating === '—' ? '—' : `⭐ ${avgRating}` },
    { ...defaultKpis[2], value: String(withPhotos) },
    { ...defaultKpis[3], value: String(anonymous) }
  ]

  function formatDate (dateStr) {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <AppLayout breadcrumbs={['Management', 'Store Reviews']}>
      <PageHeader
        title='Store Reviews'
        subtitle='Monitor customer reviews and ratings across all stores'
      />

      {isLoading ? (
        <div className='grid grid-cols-4 gap-4 mb-5 max-lg:grid-cols-2 max-sm:grid-cols-1'>
          {[...Array(4)].map((_, i) => (
            <div key={i} className='bg-surface-base rounded-lg border border-neutral-200 p-4 flex items-center gap-3.5'>
              <Skeleton width={40} height={40} rounded='rounded-lg' />
              <div className='min-w-0 flex-1'>
                <Skeleton height={10} width={80} className='mb-2' />
                <Skeleton height={20} width={48} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <KPIStrip items={kpis} />
      )}

      <div className='bg-surface-base border border-neutral-200 rounded-xl px-4 py-3.5 flex items-center gap-2.5 mb-4 shadow-sm flex-wrap'>
        <div className='relative flex-shrink-0'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400'>
            <circle cx='11' cy='11' r='8' /><path d='m21 21-4.35-4.35' />
          </svg>
          <input
            type='text'
            placeholder='Search by merchant or reviewer...'
            value={search}
            onChange={(e) => { setSearch(e.target.value || null); setPage(null) }}
            className='w-[280px] h-9 bg-neutral-50 border border-neutral-200 rounded-lg pl-8 pr-3 text-[13px] text-neutral-800 placeholder-neutral-400 outline-none focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.1)] transition-all'
          />
        </div>

        <AsyncFilterSelect
          endpoint={ENDPOINTS.merchants.list}
          value={merchantFilter}
          onChange={(val) => { setMerchantFilter(val || null); setPage(null) }}
          placeholder='All Merchants'
          formatLabel={(m) => `${m.name || m.business_name}${m.code ? ` (${m.code})` : ''}`}
          aria-label='Filter by merchant'
        />

        <select
          value={ratingFilter}
          onChange={(e) => { setRatingFilter(e.target.value || null); setPage(null) }}
          aria-label='Filter by rating'
          className='h-9 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer'
        >
          <option value=''>All Ratings</option>
          <option value='5'>⭐⭐⭐⭐⭐ 5 Stars</option>
          <option value='4'>⭐⭐⭐⭐ 4 Stars</option>
          <option value='3'>⭐⭐⭐ 3 Stars</option>
          <option value='2'>⭐⭐ 2 Stars</option>
          <option value='1'>⭐ 1 Star</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value || null); setPage(null) }}
          aria-label='Filter by status'
          className='h-9 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer'
        >
          <option value=''>All Statuses</option>
          <option value='active'>Active</option>
          <option value='inactive'>Inactive</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => { setSortBy(e.target.value || null); setPage(null) }}
          aria-label='Sort reviews'
          className='h-9 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer'
        >
          <option value=''>Newest First</option>
          <option value='created_at'>Oldest First</option>
          <option value='-ratings'>Highest Rating</option>
          <option value='ratings'>Lowest Rating</option>
        </select>

        <div className='flex items-center gap-1.5'>
          <input
            type='date'
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value || null); setPage(null) }}
            aria-label='Date from'
            className='h-9 bg-neutral-50 border border-neutral-200 rounded-lg px-2 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer'
          />
          <span className='text-[12px] text-neutral-400'>to</span>
          <input
            type='date'
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value || null); setPage(null) }}
            aria-label='Date to'
            className='h-9 bg-neutral-50 border border-neutral-200 rounded-lg px-2 text-[13px] text-neutral-700 outline-none focus:border-action cursor-pointer'
          />
        </div>

        <div className='ml-auto flex items-center gap-2'>
          {activeFilterCount > 0 && (
            <button
              onClick={() => { setSearch(null); setRatingFilter(null); setMerchantFilter(null); setStatusFilter(null); setDateFrom(null); setDateTo(null); setSortBy(null); setPage(null) }}
              className='inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer border-none'
            >
              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M18 6L6 18M6 6l12 12' /></svg>
              Clear {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''}
            </button>
          )}
          <span className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-action-light text-action'>
            {meta?.total ?? 0} reviews
          </span>
        </div>
      </div>

      <div className='bg-surface-base rounded-xl border border-neutral-200 shadow-md overflow-hidden'>
        {isLoading ? (
          <ReviewSkeleton />
        ) : reviews.length === 0 ? (
          <div className='text-center py-16'>
            <svg width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='#D1D5DB' strokeWidth='1.5' className='mx-auto mb-3'>
              <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
            </svg>
            <div className='text-[14px] font-semibold text-neutral-400'>No reviews found</div>
            <div className='text-[12px] text-neutral-400 mt-1'>Customer reviews will appear here once submitted</div>
          </div>
        ) : (
          <div className='divide-y divide-neutral-100'>
            {reviews.map(review => {
              const customerName = review.is_write_anonymously
                ? 'Anonymous'
                : review.customer
                  ? review.customer.name || `${review.customer.first_name || ''} ${review.customer.last_name || ''}`.trim() || 'Customer'
                  : 'Customer'
              const merchantName = review.merchant?.name || '—'
              const mediaCount = review.meta?.media?.store_reviews?.length || 0
              const hasReply = !!review.comment

              return (
                <div
                  key={review.id}
                  onClick={() => router.push(`/store-reviews/${review.id}`)}
                  className='px-5 py-4 hover:bg-neutral-50 transition-colors cursor-pointer flex items-start gap-4'
                >
                  <div className='flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-[13px]'>
                    {review.is_write_anonymously ? '?' : (customerName[0] || 'C').toUpperCase()}
                  </div>

                  <div className='flex-1 min-w-0'>
                    <div className='flex items-center gap-2 mb-1'>
                      <span className='text-[13px] font-semibold text-neutral-900'>{customerName}</span>
                      <span className='text-[11px] text-neutral-400'>reviewed</span>
                      <span className='text-[13px] font-semibold text-brand-700'>{merchantName}</span>
                    </div>

                    <StarRating rating={review.ratings || 0} size={12} />

                    {review.reviews && (
                      <p className='text-[13px] text-neutral-600 mt-1.5 line-clamp-2'>{review.reviews}</p>
                    )}

                    <div className='flex items-center gap-3 mt-2'>
                      <span className='text-[11px] text-neutral-400'>
                        {formatDate(review.date_of_experience || review.created_at)}
                      </span>
                      {review.number_of_people > 1 && (
                        <span className='text-[11px] text-neutral-400'>
                          👥 {review.number_of_people} people
                        </span>
                      )}
                      {mediaCount > 0 && (
                        <span className='text-[11px] text-neutral-400'>
                          🎬 {mediaCount} media
                        </span>
                      )}
                      {hasReply && (
                        <span className='inline-flex items-center gap-1 text-[11px] text-brand-600 font-medium'>
                          💬 Replied
                        </span>
                      )}
                    </div>
                  </div>

                  <div className='flex-shrink-0 text-[11px] text-neutral-400'>
                    {formatDate(review.created_at)}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {!isLoading && reviews.length > 0 && (
          <Pagination
            page={meta?.current_page || page}
            totalPages={meta?.last_page || 1}
            total={meta?.total || 0}
            perPage={meta?.per_page || 30}
            onPageChange={setPage}
          />
        )}
      </div>
    </AppLayout>
  )
}
