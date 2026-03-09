'use client'
import { useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import useList from '@/hooks/useList'
import { ENDPOINTS } from '@/lib/endpoints'

function StarRow ({ rating, size = 'sm' }) {
  const sizeClass = size === 'sm' ? 'text-[12px]' : 'text-[18px]'
  return (
    <div className='flex items-center gap-0.5'>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`${sizeClass} ${i <= rating ? 'text-[#F59E0B]' : 'text-neutral-200'}`}>★</span>
      ))}
    </div>
  )
}

function ReviewCard ({ review }) {
  const [showReply, setShowReply] = useState(false)

  return (
    <div className='bg-white border border-neutral-200 rounded-xl p-5 shadow-sm'>
      <div className='flex items-start justify-between mb-3'>
        <div className='flex items-center gap-3'>
          <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${review.avatarBg} flex items-center justify-center font-display font-bold text-[12px] text-white flex-shrink-0`}>
            {review.initials}
          </div>
          <div>
            <div className='font-semibold text-[14px] text-neutral-900'>{review.name}</div>
            <div className='flex items-center gap-2 mt-0.5'>
              <StarRow rating={review.rating} />
              <span className='w-1 h-1 rounded-full bg-neutral-300' />
              <span className='text-[12px] text-neutral-500'>{review.store}</span>
            </div>
          </div>
        </div>
        <span className='text-[12px] text-neutral-400'>{review.date}</span>
      </div>

      <p className='text-[14px] text-neutral-700 leading-relaxed mb-3'>{review.body}</p>

      <div className='flex items-center gap-2 mb-3'>
        <span className='inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 border border-neutral-200 rounded-md text-[12px] text-neutral-600'>
          <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z'/><line x1='3' y1='6' x2='21' y2='6'/><path d='M16 10a4 4 0 0 1-8 0'/></svg>
          {review.storeFull}
        </span>
      </div>

      {review.replied && review.replyText && (
        <div className='bg-[#EEFAF6] border border-[#A4E4D1] rounded-lg p-3.5 mb-3'>
          <div className='flex items-center gap-1.5 text-[12px] font-semibold text-brand-700 mb-2'>
            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='9 14 4 9 9 4'/><path d='M20 20v-7a4 4 0 0 0-4-4H4'/></svg>
            {review.replyFrom} replied · {review.replyDate}
          </div>
          <p className='text-[13px] text-neutral-700'>{review.replyText}</p>
        </div>
      )}

      {!review.replied && showReply && (
        <div className='mb-3'>
          <textarea
            className='w-full h-20 px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
            placeholder='Write a reply to this review...'
          />
          <div className='flex items-center justify-end gap-2 mt-2'>
            <button className='px-3 py-1.5 text-[12px] font-semibold text-neutral-600 border border-neutral-200 rounded-lg hover:bg-neutral-100' onClick={() => setShowReply(false)}>Cancel</button>
            <button className='px-3 py-1.5 text-[12px] font-semibold bg-[#4FA968] text-white rounded-lg hover:bg-[#3F9558]'>Post Reply</button>
          </div>
        </div>
      )}

      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-1.5 text-[12px] text-neutral-500'>
          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z'/><path d='M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3'/></svg>
          {review.helpful} found helpful
        </div>
        <div className='flex items-center gap-2'>
          {review.replied ? (
            <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCFCE7] text-[#16A34A]'>Replied</span>
          ) : (
            <>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${review.urgent ? 'bg-[#FEE2E2] text-[#DC2626]' : 'bg-neutral-100 text-neutral-600'}`}>
                {review.urgent ? 'Needs Attention' : 'Unreplied'}
              </span>
              <button
                onClick={() => setShowReply(!showReply)}
                className='inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold bg-brand-600 text-white rounded-lg hover:bg-brand-700'
              >
                <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='9 14 4 9 9 4'/><path d='M20 20v-7a4 4 0 0 0-4-4H4'/></svg>
                Reply
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function MerchantReviewsPage () {
  const { data: apiReviews, isLoading } = useList(ENDPOINTS.storeReviews.list)

  const RATING_BARS = [
    { stars: 5, count: 740, pct: 60, color: 'bg-[#4FA968]' },
    { stars: 4, count: 308, pct: 25, color: 'bg-[#4FA968]' },
    { stars: 3, count: 99, pct: 8, color: 'bg-[#F59E0B]' },
    { stars: 2, count: 49, pct: 4, color: 'bg-[#EF4444]' },
    { stars: 1, count: 37, pct: 3, color: 'bg-[#EF4444]' },
  ]

  return (
    <AppLayout breadcrumbs={['Merchant Portal', 'Reviews']}>
      <div className='pb-4'>
        {/* Page header */}
        <div className='flex items-center justify-between mb-6'>
          <div>
            <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-0.5'>Customer Reviews</h1>
            <p className='text-[14px] text-neutral-500'>Monitor and respond to customer feedback</p>
          </div>
        </div>

        {/* Filters */}
        <div className='flex items-center gap-3 mb-5 flex-wrap'>
          <div className='flex-1 max-w-[280px] relative'>
            <div className='absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400'>
              <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><circle cx='11' cy='11' r='8'/><path d='m21 21-4.35-4.35'/></svg>
            </div>
            <input type='text' placeholder='Search reviews...' className='w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400' />
          </div>
          <select className='h-9 px-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-brand-400'>
            <option>All Ratings</option>
            <option>5 Stars</option>
            <option>4 Stars</option>
            <option>3 Stars</option>
            <option>2 Stars</option>
            <option>1 Star</option>
          </select>
          <select className='h-9 px-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-brand-400'>
            <option>All Stores</option>
            <option>BGC High Street</option>
            <option>SM Megamall</option>
            <option>Ayala Makati</option>
            <option>Mall of Asia</option>
            <option>Robinsons Ermita</option>
          </select>
          <select className='h-9 px-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-brand-400'>
            <option>All Status</option>
            <option>Replied</option>
            <option>Unreplied</option>
          </select>
        </div>

        {/* Summary Card */}
        <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm mb-6'>
          <div className='flex items-start gap-10 flex-wrap'>
            {/* Big Rating */}
            <div className='flex flex-col items-center'>
              <div className='font-display text-[48px] font-bold text-neutral-900 leading-none'>4.6</div>
              <div className='flex items-center gap-0.5 my-1.5'>
                {[1, 2, 3, 4].map((i) => <span key={i} className='text-[18px] text-[#F59E0B]'>★</span>)}
                <span className='relative text-[18px]'>
                  <span className='absolute left-0 overflow-hidden w-[60%] text-[#F59E0B]'>★</span>
                  <span className='text-neutral-200'>★</span>
                </span>
              </div>
              <div className='text-[12px] text-neutral-500'>Based on 1,234 reviews</div>
            </div>

            {/* Rating Bars */}
            <div className='flex flex-col gap-1.5 flex-1 min-w-[200px]'>
              {RATING_BARS.map((bar) => (
                <div key={bar.stars} className='flex items-center gap-3'>
                  <div className='text-[12px] font-semibold text-neutral-700 w-5 text-right'>{bar.stars}<span className='text-[#F59E0B] ml-0.5'>★</span></div>
                  <div className='flex-1 h-2 bg-neutral-100 rounded-full'>
                    <div className={`h-2 rounded-full ${bar.color}`} style={{ width: `${bar.pct}%` }} />
                  </div>
                  <div className='text-[12px] text-neutral-500 w-8'>{bar.count}</div>
                </div>
              ))}
            </div>

            {/* Quick Stats */}
            <div className='flex gap-6'>
              {[
                { val: '1,234', label: 'Total Reviews' },
                { val: '89', label: 'This Month' },
                { val: '78%', label: 'Response Rate', valClass: 'text-[#4FA968]' },
              ].map((s) => (
                <div key={s.label} className='text-center'>
                  <div className={`font-display text-[22px] font-bold ${s.valClass || 'text-neutral-900'}`}>{s.val}</div>
                  <div className='text-[12px] text-neutral-500 mt-0.5'>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Review List */}
        <div className='flex flex-col gap-4'>
          {apiReviews.map((review) => (
            <ReviewCard key={review.id || review.name} review={review} />
          ))}
        </div>
      </div>
    </AppLayout>
  )
}
