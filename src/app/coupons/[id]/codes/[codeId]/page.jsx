'use client'

import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import useList from '@/hooks/useList'
import { ENDPOINTS } from '@/lib/endpoints'

function formatDate (dateStr) {
  if (!dateStr) return '—'
  const cleaned = String(dateStr).trim().split(' ')[0]
  const d = new Date(cleaned + 'T00:00:00')
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatDateTime (dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

export default function CouponCodeDetailPage () {
  const { id, codeId } = useParams()
  const router = useRouter()

  const { data: codes, isLoading } = useList(ENDPOINTS.promotions.coupons(id), {
    params: {
      'filter[reference_number]': decodeURIComponent(codeId)
    }
  })

  const code = codes?.[0] || null

  if (isLoading) {
    return (
      <AppLayout breadcrumbs={['Management', 'Coupons', 'Coupon Detail', 'Code Detail']}>
        <div className='pb-4'>
          <div className='h-4 w-32 bg-neutral-200 rounded animate-pulse mb-5' />
          <div className='flex flex-col gap-2 mb-7'>
            <div className='h-10 w-72 bg-neutral-200 rounded-lg animate-pulse' />
            <div className='h-5 w-48 bg-neutral-200 rounded animate-pulse' />
          </div>
          <div className='grid grid-cols-[3fr_2fr] gap-6 max-[1200px]:grid-cols-1'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='h-5 w-40 bg-neutral-200 rounded animate-pulse mb-5' />
              <div className='grid grid-cols-2 gap-4'>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i}>
                    <div className='h-3 w-24 bg-neutral-200 rounded animate-pulse mb-2' />
                    <div className='h-5 w-32 bg-neutral-200 rounded animate-pulse' />
                  </div>
                ))}
              </div>
            </div>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='h-5 w-36 bg-neutral-200 rounded animate-pulse mb-4' />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className='flex justify-between py-2.5 border-b border-neutral-100'>
                  <div className='h-4 w-24 bg-neutral-200 rounded animate-pulse' />
                  <div className='h-4 w-20 bg-neutral-200 rounded animate-pulse' />
                </div>
              ))}
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  if (!code) {
    return (
      <AppLayout breadcrumbs={['Management', 'Coupons', 'Coupon Detail', 'Not Found']}>
        <div className='flex flex-col items-center justify-center py-20 gap-4'>
          <div className='w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center'>
            <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' className='text-neutral-400'>
              <circle cx='12' cy='12' r='10' />
              <line x1='12' y1='8' x2='12' y2='12' />
              <line x1='12' y1='16' x2='12.01' y2='16' />
            </svg>
          </div>
          <h2 className='text-[18px] font-semibold text-neutral-900'>Coupon Code Not Found</h2>
          <p className='text-[14px] text-neutral-500'>The coupon code you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Button variant='outline' onClick={() => router.push(`/coupons/${id}`)}>Back to Coupon</Button>
        </div>
      </AppLayout>
    )
  }

  const details = [
    { label: 'Reference Number', value: code.reference_number, mono: true },
    { label: 'Status', value: <StatusBadge status={code.status} /> },
    { label: 'Promotion ID', value: code.promotion_id || '—' },
    { label: 'Created At', value: formatDateTime(code.created_at) },
    { label: 'Updated At', value: formatDateTime(code.updated_at) },
    { label: 'Updated By', value: code.updated_by || '—' },
  ]

  const claimInfo = [
    { label: 'Claimed By', value: code.claimed_by || '—' },
    { label: 'Claimed By UUID', value: code.claimed_by_uuid || '—' },
    { label: 'Claimed Date', value: formatDateTime(code.claimed_date) },
    { label: 'Redeemed Date', value: formatDateTime(code.redeemed_date) },
    { label: 'Validity Date', value: formatDate(code.validity_date) },
    { label: 'Remarks', value: code.remarks || '—' },
  ]

  return (
    <AppLayout breadcrumbs={['Management', 'Coupons', 'Coupon Detail', 'Code Detail']}>
      <div className='pb-4'>
        <button onClick={() => router.push(`/coupons/${id}`)} className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 bg-transparent border-none cursor-pointer p-0'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Coupon
        </button>

        <div className='flex items-start justify-between mb-7 gap-4'>
          <div className='flex flex-col gap-2'>
            <h1 className='font-mono text-[26px] font-bold text-neutral-900 tracking-[2px] bg-neutral-100 border-2 border-dashed border-neutral-300 px-4 py-2 rounded-lg inline-block m-0'>
              {code.reference_number || '—'}
            </h1>
            <div className='flex items-center gap-2.5 flex-wrap'>
              <StatusBadge status={code.status} />
              <span className='text-[12px] text-neutral-500'>Coupon Code</span>
              <span className='text-neutral-300 text-[12px]'>·</span>
              <span className='text-[12px] text-neutral-500'>Created {formatDate(code.created_at)}</span>
            </div>
          </div>
        </div>

        <div className='grid grid-cols-[3fr_2fr] gap-6 items-start max-[1200px]:grid-cols-1'>
          <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <h2 className='font-display text-[14px] font-semibold text-neutral-900 mb-5 m-0'>Code Details</h2>
            <div className='grid grid-cols-2 gap-4'>
              {details.map((item) => (
                <div key={item.label}>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>{item.label}</div>
                  {typeof item.value === 'string' ? (
                    <div className={`text-[14px] text-neutral-900 ${item.mono ? 'font-mono font-bold tracking-[1px]' : ''}`}>{item.value}</div>
                  ) : (
                    item.value
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
            <h2 className='font-display text-[14px] font-semibold text-neutral-900 mb-4 m-0'>Claim &amp; Redemption</h2>
            {claimInfo.map((row) => (
              <div key={row.label} className='flex items-center justify-between py-2.5 border-b border-neutral-100 last:border-0'>
                <span className='text-[12px] text-neutral-500'>{row.label}</span>
                <span className='text-[13px] font-semibold text-neutral-900 text-right max-w-[60%] truncate'>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
