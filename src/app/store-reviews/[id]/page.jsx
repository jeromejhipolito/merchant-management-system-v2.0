'use client'

import { useState, useEffect } from 'react'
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

function MediaLightbox ({ items, initialIndex, onClose }) {
  const [index, setIndex] = useState(initialIndex || 0)
  const current = items[index]
  const isVideo = current?.url?.match?.(/\.(mp4|webm|mov)$/i)

  useEffect(() => {
    function handleKey (e) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight' && index < items.length - 1) setIndex(i => i + 1)
      if (e.key === 'ArrowLeft' && index > 0) setIndex(i => i - 1)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [index, items.length, onClose])

  return (
    <div className='fixed inset-0 z-[70] flex items-center justify-center bg-black/80' onClick={onClose}>
      <div className='relative max-w-[90vw] max-h-[90vh]' onClick={e => e.stopPropagation()}>
        {isVideo ? (
          <video src={current.url} controls autoPlay className='max-w-[90vw] max-h-[85vh] rounded-lg' />
        ) : (
          <img src={current.url} alt='' className='max-w-[90vw] max-h-[85vh] rounded-lg object-contain' />
        )}

        <button onClick={onClose} className='absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-neutral-600 hover:text-neutral-900 cursor-pointer border-none text-[16px] font-bold'>
          ×
        </button>

        {items.length > 1 && (
          <>
            {index > 0 && (
              <button onClick={() => setIndex(i => i - 1)} className='absolute left-[-48px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center cursor-pointer border-none'>
                <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
              </button>
            )}
            {index < items.length - 1 && (
              <button onClick={() => setIndex(i => i + 1)} className='absolute right-[-48px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center cursor-pointer border-none'>
                <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='9 18 15 12 9 6' /></svg>
              </button>
            )}
            <div className='absolute bottom-[-32px] left-1/2 -translate-x-1/2 text-[12px] text-white/70 font-medium'>
              {index + 1} / {items.length}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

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
  const [replyImages, setReplyImages] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [replyError, setReplyError] = useState(null)

  useEffect(() => {
    function handleBeforeUnload (e) {
      if (replyText.trim() || replyImages.length > 0) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [replyText, replyImages])

  const [lightbox, setLightbox] = useState(null)

  const { data: raw, isLoading, mutate } = useSWR(
    id ? `${ENDPOINTS.storeReviews.detail(id)}?include=customer,merchant,comment` : null
  )

  function handleImageSelect (e) {
    const files = Array.from(e.target.files || [])
    const valid = files.filter(f => {
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(f.type)) return false
      if (f.size > 5 * 1024 * 1024) return false
      return true
    })
    setReplyImages(valid)
  }

  function removeImage (index) {
    setReplyImages(prev => prev.filter((_, i) => i !== index))
  }

  async function handleReplySubmit (e) {
    e.preventDefault()
    if (!replyText.trim() || isSubmitting) return
    setIsSubmitting(true)
    setReplyError(null)
    try {
      let payload
      if (replyImages.length > 0) {
        payload = new FormData()
        payload.append('comment', replyText.trim())
        replyImages.forEach(img => {
          payload.append('images', img)
        })
      } else {
        payload = { comment: replyText.trim() }
      }
      await api.post(ENDPOINTS.storeReviews.comment(id), payload)
      setReplyText('')
      setReplyImages([])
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
                    Media ({media.length})
                  </div>
                  <div className='flex gap-2 flex-wrap'>
                    {media.map((m, i) => {
                      const isVideo = m.url?.match(/\.(mp4|webm|mov|avi)$/i) || m.mime_type?.startsWith?.('video/')
                      return isVideo ? (
                        <div
                          key={m.uuid || i}
                          className='relative w-24 h-24 rounded-lg overflow-hidden border border-neutral-200 cursor-pointer hover:opacity-80 transition-opacity bg-black'
                          onClick={() => setLightbox({ items: media, index: i })}
                        >
                          <video src={m.url} className='w-full h-full object-cover' muted preload='metadata' />
                          <div className='absolute inset-0 flex items-center justify-center bg-black/30'>
                            <svg width='24' height='24' viewBox='0 0 24 24' fill='white'><polygon points='5 3 19 12 5 21 5 3' /></svg>
                          </div>
                        </div>
                      ) : (
                        <img
                          key={m.uuid || i}
                          src={m.url}
                          alt={`Review media ${i + 1}`}
                          className='w-24 h-24 rounded-lg object-cover border border-neutral-200 cursor-pointer hover:opacity-80 transition-opacity'
                          onClick={() => setLightbox({ items: media, index: i })}
                        />
                      )
                    })}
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
                  {(commentAttrs.replied_by?.name || commentAttrs.author?.name) && (
                    <span className='text-[11px] text-brand-600'>
                      by {commentAttrs.replied_by?.name || commentAttrs.author?.name}
                      {commentAttrs.replied_by?.role && (
                        <span className='text-brand-400'> ({commentAttrs.replied_by.role})</span>
                      )}
                    </span>
                  )}
                  {commentAttrs.created_at && (
                    <span className='text-[11px] text-brand-500'>{formatDate(commentAttrs.created_at)}</span>
                  )}
                </div>
                <p className='text-[13px] text-brand-800 leading-relaxed'>
                  {commentAttrs.comment}
                </p>
                {commentAttrs.images?.length > 0 && (
                  <div className='flex gap-2 flex-wrap mt-3'>
                    {commentAttrs.images.map((img, i) => (
                      <img
                        key={img.uuid || i}
                        src={img.url}
                        alt={`Reply photo ${i + 1}`}
                        className='w-24 h-24 rounded-lg object-cover border border-brand-200 cursor-pointer hover:opacity-80 transition-opacity'
                        onClick={() => setLightbox({ items: commentAttrs.images, index: i })}
                      />
                    ))}
                  </div>
                )}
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
                  {replyImages.length > 0 && (
                    <div className='flex gap-2 flex-wrap mt-2'>
                      {replyImages.map((img, i) => (
                        <div key={i} className='relative group'>
                          <img
                            src={URL.createObjectURL(img)}
                            alt={`Upload ${i + 1}`}
                            className='w-16 h-16 rounded-lg object-cover border border-neutral-200'
                          />
                          <button
                            type='button'
                            onClick={() => removeImage(i)}
                            className='absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-none'
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className='flex items-center justify-between mt-2'>
                    <div className='flex items-center gap-3'>
                      <span className='text-[11px] text-neutral-400'>
                        {replyText.length}/2000
                      </span>
                      <label className='flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-700 cursor-pointer transition-colors'>
                        <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                          <rect x='3' y='3' width='18' height='18' rx='2' ry='2' />
                          <circle cx='8.5' cy='8.5' r='1.5' />
                          <polyline points='21 15 16 10 5 21' />
                        </svg>
                        Attach Image
                        <input
                          type='file'
                          accept='.jpg,.jpeg,.png'
                          onChange={handleImageSelect}
                          className='hidden'
                        />
                      </label>
                    </div>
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

      {lightbox && (
        <MediaLightbox
          items={lightbox.items}
          initialIndex={lightbox.index}
          onClose={() => setLightbox(null)}
        />
      )}
    </AppLayout>
  )
}
