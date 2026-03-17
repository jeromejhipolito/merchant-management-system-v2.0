'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import useSWR from 'swr'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import Skeleton from '@/components/ui/Skeleton'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import useAuthStore from '@/stores/authStore'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function StarRating ({ rating, size = 16 }) {
  return (
    <div className='flex items-center gap-0.5'>
      {[1, 2, 3, 4, 5].map(star => (
        <svg key={star} width={size} height={size} viewBox='0 0 24 24' fill={star <= rating ? '#F59E0B' : 'none'} stroke={star <= rating ? '#F59E0B' : '#D1D5DB'} strokeWidth='1.5'>
          <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />
        </svg>
      ))}
      <span className='ml-1.5 text-[15px] font-bold text-neutral-800'>{Number(rating).toFixed(1)}</span>
    </div>
  )
}

function formatDate (dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime (timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const h12 = hour % 12 || 12
  return `${h12}:${m} ${ampm}`
}

function DetailSkeleton () {
  return (
    <div className='space-y-4'>
      <Skeleton height={20} width={200} />
      <Skeleton height={40} width={300} />
      <Skeleton height={80} width='100%' />
    </div>
  )
}

export default function StoreReviewDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const permissions = useAuthStore(s => s.permissions)
  const canReply = permissions?.includes('review.create') || permissions?.includes('*')
  const [replyText, setReplyText] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [replyError, setReplyError] = useState(null)

  const { data: raw, isLoading, mutate } = useSWR(
    id ? `${ENDPOINTS.storeReviews.detail(id)}?include=customer,merchant,comment` : null
  )

  async function handleReplySubmit (e) {
    e.preventDefault()
    if (!replyText.trim() || isSubmitting) return
    setIsSubmitting(true)
    setReplyError(null)
    try {
      await api.post(ENDPOINTS.storeReviews.comment(id), { comment: replyText.trim() })
      setReplyText('')
      mutate()
    } catch (err) {
      setReplyError(err?.message || 'Failed to submit reply')
    } finally {
      setIsSubmitting(false)
    }
  }

  const review = raw?.data
    ? (raw.data.attributes ? { id: raw.data.id, ...raw.data.attributes, meta: raw.data.meta } : raw.data)
    : raw || null

  const merchant = review?.merchant || raw?.included?.find(i => i.type === 'merchants') || null
  const merchantAttrs = merchant?.attributes || merchant || {}
  const customer = review?.customer || raw?.included?.find(i => i.type === 'customers') || null
  const customerAttrs = customer?.attributes || customer || {}
  const comment = review?.comment
  const commentAttrs = comment?.attributes || comment || {}
  const media = review?.meta?.media?.store_reviews || []

  const customerName = review?.is_write_anonymously
    ? 'Anonymous Reviewer'
    : customerAttrs.name || `${customerAttrs.first_name || ''} ${customerAttrs.last_name || ''}`.trim() || 'Customer'

  return (
    <AppLayout breadcrumbs={['Management', 'Store Reviews', 'Review Detail']}>
      <div className='max-w-[900px]'>
        <button
          onClick={() => router.push('/store-reviews')}
          className='flex items-center gap-1.5 text-[13px] font-medium text-brand-600 hover:text-brand-700 mb-4 bg-transparent border-none cursor-pointer'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Reviews
        </button>

        {isLoading ? (
          <DetailSkeleton />
        ) : !review ? (
          <div className='bg-surface-base rounded-xl border border-neutral-200 p-10 text-center'>
            <svg width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='#D1D5DB' strokeWidth='1.5' className='mx-auto mb-3'>
              <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
            </svg>
            <h2 className='text-[15px] font-semibold text-neutral-500'>Review not found</h2>
            <p className='text-[13px] text-neutral-400 mt-1'>This review may have been removed or does not exist.</p>
            <Button variant='action' className='mt-4' onClick={() => router.push('/store-reviews')}>Go to Reviews</Button>
          </div>
        ) : (
          <div className='space-y-4'>
            <div className='bg-surface-base rounded-xl border border-neutral-200 p-6'>
              <div className='flex items-start justify-between mb-4'>
                <div>
                  <h1 className='text-[18px] font-bold text-neutral-900 mb-1'>
                    {merchantAttrs.name || '—'}
                  </h1>
                  <div className='flex items-center gap-2 text-[12px] text-neutral-500'>
                    <span>Reviewed by <strong className='text-neutral-700'>{customerName}</strong></span>
                    <span>·</span>
                    <span>{formatDate(review.date_of_experience || review.created_at)}</span>
                    {review.time_of_experience && (
                      <>
                        <span>·</span>
                        <span>{formatTime(review.time_of_experience)}</span>
                      </>
                    )}
                  </div>
                </div>
                <StatusBadge status={review.status || 'active'} />
              </div>

              <StarRating rating={review.ratings || 0} size={18} />

              {review.reviews && (
                <p className='text-[14px] text-neutral-700 leading-relaxed mt-4'>
                  {review.reviews}
                </p>
              )}

              {media.length > 0 && (
                <div className='mt-4'>
                  <div className='text-[11px] font-semibold text-neutral-500 uppercase tracking-wider mb-2'>
                    Photos ({media.length})
                  </div>
                  <div className='flex gap-2 flex-wrap'>
                    {media.map((m, i) => (
                      <img
                        key={m.uuid || i}
                        src={m.url}
                        alt={`Review photo ${i + 1}`}
                        className='w-24 h-24 rounded-lg object-cover border border-neutral-200'
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className='bg-surface-base rounded-xl border border-neutral-200 p-5'>
              <h2 className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wider mb-3'>Experience Details</h2>
              <div className='grid grid-cols-3 gap-4 max-sm:grid-cols-1'>
                <div>
                  <div className='text-[11px] text-neutral-400 mb-0.5'>Date of Experience</div>
                  <div className='text-[13px] font-medium text-neutral-800'>
                    {formatDate(review.date_of_experience)}
                  </div>
                </div>
                {review.time_of_experience && (
                  <div>
                    <div className='text-[11px] text-neutral-400 mb-0.5'>Time</div>
                    <div className='text-[13px] font-medium text-neutral-800'>
                      {formatTime(review.time_of_experience)}
                    </div>
                  </div>
                )}
                <div>
                  <div className='text-[11px] text-neutral-400 mb-0.5'>Party Size</div>
                  <div className='text-[13px] font-medium text-neutral-800'>
                    {review.number_of_people || 1} {review.number_of_people > 1 ? 'people' : 'person'}
                  </div>
                </div>
                <div>
                  <div className='text-[11px] text-neutral-400 mb-0.5'>Anonymous</div>
                  <div className='text-[13px] font-medium text-neutral-800'>
                    {review.is_write_anonymously ? 'Yes' : 'No'}
                  </div>
                </div>
              </div>
            </div>

            {comment && commentAttrs.comment ? (
              <div className='bg-brand-50 rounded-xl border border-brand-200 p-5'>
                <div className='flex items-center gap-2 mb-2'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-brand-600'>
                    <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                  </svg>
                  <span className='text-[13px] font-semibold text-brand-700'>Merchant Reply</span>
                  {commentAttrs.created_at && (
                    <span className='text-[11px] text-brand-500'>{formatDate(commentAttrs.created_at)}</span>
                  )}
                </div>
                <p className='text-[13px] text-brand-800 leading-relaxed'>
                  {commentAttrs.comment}
                </p>
              </div>
            ) : canReply && (
              <div className='bg-surface-base rounded-xl border border-neutral-200 p-5'>
                <div className='flex items-center gap-2 mb-3'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-neutral-500'>
                    <path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z' />
                  </svg>
                  <span className='text-[13px] font-semibold text-neutral-700'>Reply to Review</span>
                </div>
                <form onSubmit={handleReplySubmit}>
                  <textarea
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder='Write a reply to this review...'
                    rows={3}
                    maxLength={2000}
                    className='w-full bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-2.5 text-[13px] text-neutral-800 placeholder-neutral-400 outline-none focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.1)] transition-all resize-none'
                  />
                  <div className='flex items-center justify-between mt-2'>
                    <span className='text-[11px] text-neutral-400'>
                      {replyText.length}/2000
                    </span>
                    <Button
                      type='submit'
                      variant='action'
                      disabled={!replyText.trim() || isSubmitting}
                      className='text-[13px] px-4 py-2'
                    >
                      {isSubmitting ? 'Sending...' : 'Send Reply'}
                    </Button>
                  </div>
                  {replyError && (
                    <p className='text-[12px] text-red-500 mt-2'>{replyError}</p>
                  )}
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
