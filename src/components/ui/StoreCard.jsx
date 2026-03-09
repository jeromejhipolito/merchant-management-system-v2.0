import Link from 'next/link'
import StatusBadge from '@/components/ui/StatusBadge'

function StoreMetric ({ label, value, color }) {
  return (
    <div className='text-center'>
      <div className={`text-[16px] font-bold font-display ${color || 'text-neutral-900'}`}>{value}</div>
      <div className='text-[10px] font-semibold text-neutral-400 uppercase tracking-wide'>{label}</div>
    </div>
  )
}

export default function StoreCard ({ store }) {
  const address = [store.city, store.province].filter(Boolean).join(', ')

  return (
    <div className='bg-surface-base rounded-xl border border-neutral-200 p-5 flex flex-col gap-4 hover:shadow-md transition-shadow'>
      <div className='flex items-start justify-between gap-3'>
        <div className='flex items-center gap-3 min-w-0'>
          <div className='w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center flex-shrink-0 text-brand-600'>
            <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
              <path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' />
              <polyline points='9 22 9 12 15 12 15 22' />
            </svg>
          </div>
          <div className='min-w-0'>
            <div className='text-[14px] font-bold text-neutral-900 truncate'>{store.name}</div>
            {address && <div className='text-[12px] text-neutral-500 truncate'>{address}</div>}
          </div>
        </div>
        <StatusBadge status={store.status || 'active'} />
      </div>

      <div className='grid grid-cols-3 gap-2 py-3 border-y border-neutral-100'>
        <StoreMetric label='Reviews' value={store.reviews_count || 0} color='text-brand-600' />
        <StoreMetric label='Rating' value={store.rating ? store.rating.toFixed(1) : '—'} color='text-warning' />
        <StoreMetric label='Ads' value={store.ads_count || 0} />
      </div>

      <div className='flex items-center gap-2'>
        <Link
          href={`/stores/${store.id}`}
          className='flex-1 h-[34px] rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[12px] font-semibold flex items-center justify-center transition-colors no-underline'
        >
          Manage
        </Link>
        <Link
          href={`/store-reviews/${store.id}`}
          className='h-[34px] px-3 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[12px] font-semibold flex items-center justify-center transition-colors no-underline'
        >
          Reviews
        </Link>
      </div>
    </div>
  )
}
