'use client'

import { useParams, useRouter } from 'next/navigation'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import useStoreReview from '@/hooks/useStoreReview'

export default function StoreReviewBusinessPage () {
  const { id } = useParams()
  const router = useRouter()
  const { review, isLoading } = useStoreReview(id)

  if (isLoading) return <PageSkeleton />

  const merchant = review?.merchant || {}

  function Field ({ label, value }) {
    return (
      <div>
        <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>{label}</div>
        <div className='text-[14px] font-semibold text-neutral-900'>{value || '—'}</div>
      </div>
    )
  }

  return (
    <div className='p-6'>
      <PageHeader
        title='Business Details Review'
        subtitle={`Reviewing store: ${merchant.name || '...'}`}
        backHref={`/store-reviews/${id}`}
      />

      <div className='max-w-2xl mx-auto mt-2 space-y-5'>
        <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
          <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-4'>Basic Information</div>
          <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
            <Field label='Business Name' value={merchant.name} />
            <Field label='Status'>
              <StatusBadge status={review?.status || 'pending'} />
            </Field>
            <Field label='Registration Number' value={merchant.registration_number} />
            <Field label='TIN' value={merchant.tin} />
            <Field label='Line of Business' value={merchant.line_of_business} />
            <Field label='Membership' value={merchant.membership_plan} />
          </div>
        </div>

        <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
          <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-4'>Contact & Address</div>
          <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
            <Field label='Contact Person' value={`${merchant.first_name || ''} ${merchant.last_name || ''}`} />
            <Field label='Email' value={merchant.email} />
            <Field label='Phone' value={merchant.phone} />
            <Field label='Website' value={merchant.website} />
          </div>
          <div className='mt-4 pt-4 border-t border-neutral-100'>
            <Field label='Address' value={merchant.address} />
          </div>
        </div>

        {merchant.description && (
          <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
            <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Description</div>
            <p className='text-[13px] text-neutral-700 leading-relaxed'>{merchant.description}</p>
          </div>
        )}

        <div className='flex justify-end gap-3'>
          <Button variant='outline' onClick={() => router.push(`/store-reviews/${id}`)}>
            Back to Overview
          </Button>
          <Button onClick={() => router.push(`/store-reviews/${id}/gallery`)}>
            Review Gallery
          </Button>
        </div>
      </div>
    </div>
  )
}
