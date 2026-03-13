'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import MultiStepStepper from '@/components/ui/MultiStepStepper'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import BusinessHoursBuilder from '@/components/ui/BusinessHoursBuilder'
import PaymentMethodToggles from '@/components/ui/PaymentMethodToggles'
import useStoreReview from '@/hooks/useStoreReview'

function OverviewStep ({ review }) {
  return (
    <div className='space-y-4'>
      <div className='bg-neutral-50 rounded-xl border border-neutral-200 p-4'>
        <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Store Name</div>
            <div className='text-[14px] font-bold text-neutral-900'>{review?.merchant?.name || '—'}</div>
          </div>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Review Status</div>
            <StatusBadge status={review?.status || 'pending'} />
          </div>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Submitted By</div>
            <div className='text-[13px] text-neutral-700'>{review?.merchant?.email || '—'}</div>
          </div>
          <div>
            <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1'>Submitted At</div>
            <div className='text-[13px] text-neutral-700'>
              {review?.created_at ? new Date(review.created_at).toLocaleDateString() : '—'}
            </div>
          </div>
        </div>
      </div>

      {review?.merchant?.description && (
        <div className='bg-neutral-50 rounded-xl border border-neutral-200 p-4'>
          <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-2'>Business Description</div>
          <p className='text-[13px] text-neutral-700 leading-relaxed'>{review.merchant.description}</p>
        </div>
      )}
    </div>
  )
}

function DecisionStep ({ review, submitComment, isSubmitting, error }) {
  const [comment, setComment] = useState('')
  const [decision, setDecision] = useState(null)
  const router = useRouter()

  async function handleSubmit () {
    if (!decision) return
    const ok = await submitComment(comment, decision)
    if (ok) router.push('/store-reviews')
  }

  return (
    <div className='space-y-4'>
      <div className='text-[13px] font-semibold text-neutral-700 mb-3'>Choose a decision for this store review:</div>
      <div className='grid grid-cols-2 gap-3'>
        <button
          onClick={() => setDecision('approved')}
          className={`p-4 rounded-xl border-2 text-left transition-colors ${
            decision === 'approved'
              ? 'border-success bg-success-light'
              : 'border-neutral-200 hover:border-neutral-300'
          }`}
        >
          <div className='flex items-center gap-2 mb-1'>
            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke={decision === 'approved' ? '#10b981' : '#9ca3af'} strokeWidth='2'>
              <polyline points='20 6 9 17 4 12' />
            </svg>
            <span className={`text-[13px] font-bold ${decision === 'approved' ? 'text-success' : 'text-neutral-600'}`}>Approve</span>
          </div>
          <p className='text-[11px] text-neutral-500'>Merchant store is verified and live</p>
        </button>
        <button
          onClick={() => setDecision('rejected')}
          className={`p-4 rounded-xl border-2 text-left transition-colors ${
            decision === 'rejected'
              ? 'border-error bg-error-light'
              : 'border-neutral-200 hover:border-neutral-300'
          }`}
        >
          <div className='flex items-center gap-2 mb-1'>
            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke={decision === 'rejected' ? '#ef4444' : '#9ca3af'} strokeWidth='2'>
              <line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' />
            </svg>
            <span className={`text-[13px] font-bold ${decision === 'rejected' ? 'text-error' : 'text-neutral-600'}`}>Reject</span>
          </div>
          <p className='text-[11px] text-neutral-500'>Request corrections or deny application</p>
        </button>
      </div>

      <div>
        <label className='block text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-1.5'>
          Review Comment {decision === 'rejected' && <span className='text-error'>*</span>}
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder='Add notes or feedback for the merchant...'
          rows={4}
          className='w-full px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
        />
      </div>

      {error && (
        <div className='bg-error-light border border-error/20 rounded-lg px-3 py-2 text-[12px] text-error'>{error}</div>
      )}

      <Button
        onClick={handleSubmit}
        disabled={!decision || (decision === 'rejected' && !comment) || isSubmitting}
        className='w-full'
      >
        {isSubmitting ? 'Submitting...' : 'Submit Decision'}
      </Button>
    </div>
  )
}

export default function StoreReviewDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const hasAccess = usePermissionGuard('review.view')
  const {
    steps,
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,
    review,
    isLoading,
    isSubmitting,
    error,
    submitComment,
  } = useStoreReview(id)

  if (!hasAccess) return null

  if (isLoading) return <AppLayout breadcrumbs={['Operations', 'Store Info Review', 'Review']}><PageSkeleton /></AppLayout>

  function renderStep () {
    switch (steps[currentStep]?.key) {
      case 'overview': return <OverviewStep review={review} />
      case 'business': return (
        <div className='bg-neutral-50 rounded-xl border border-neutral-200 p-4'>
          <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1 text-[13px]'>
            <div>
              <div className='text-[11px] font-semibold text-neutral-400 uppercase mb-1'>Registration No.</div>
              <div className='font-semibold text-neutral-800'>{review?.merchant?.registration_number || '—'}</div>
            </div>
            <div>
              <div className='text-[11px] font-semibold text-neutral-400 uppercase mb-1'>TIN</div>
              <div className='font-semibold text-neutral-800'>{review?.merchant?.tin || '—'}</div>
            </div>
            <div>
              <div className='text-[11px] font-semibold text-neutral-400 uppercase mb-1'>Address</div>
              <div className='font-semibold text-neutral-800'>{review?.merchant?.address || '—'}</div>
            </div>
          </div>
        </div>
      )
      case 'gallery': return (
        <div className='text-[13px] text-neutral-500 text-center py-8'>
          Gallery photos submitted by merchant
        </div>
      )
      case 'legal': return (
        <div className='space-y-3'>
          {['business_permit', 'dti_sec', 'bir', 'valid_id'].map(key => (
            <div key={key} className='flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-200'>
              <span className='text-[13px] font-semibold text-neutral-700'>
                {key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
              </span>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                review?.legal_docs?.[key] ? 'bg-success-light text-success' : 'bg-warning-light text-warning'
              }`}>
                {review?.legal_docs?.[key] ? 'Uploaded' : 'Missing'}
              </span>
            </div>
          ))}
        </div>
      )
      case 'hours': return (
        <BusinessHoursBuilder value={review?.merchant?.business_hours || {}} mode='display' />
      )
      case 'payment': return (
        <PaymentMethodToggles value={review?.merchant?.payment_methods || []} mode='display' />
      )
      case 'decision': return (
        <DecisionStep
          review={review}
          submitComment={submitComment}
          isSubmitting={isSubmitting}
          error={error}
        />
      )
      default: return null
    }
  }

  return (
    <AppLayout breadcrumbs={['Operations', 'Store Info Review', review?.merchant?.name || 'Review']}>
      <div className='pb-4'>
        <button
          type='button'
          onClick={() => router.push('/store-reviews')}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer bg-transparent border-none p-0'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Store Reviews
        </button>

        <PageHeader
          title='Store Review'
          subtitle={`Reviewing: ${review?.merchant?.name || 'Store Application'}`}
        />

      <div className='max-w-2xl mx-auto'>
        <div className='overflow-x-auto pb-2 mb-6'>
          <MultiStepStepper steps={steps} currentStep={currentStep} onStepClick={setCurrentStep} />
        </div>

        <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
          <div className='mb-5'>
            <h2 className='text-[16px] font-bold text-neutral-900'>{steps[currentStep]?.label}</h2>
            <div className='text-[12px] text-neutral-400'>Step {currentStep + 1} of {steps.length}</div>
          </div>

          {renderStep()}

          {steps[currentStep]?.key !== 'decision' && (
            <div className='flex items-center justify-between mt-6 pt-5 border-t border-neutral-100'>
              <Button variant='outline' onClick={prevStep} disabled={currentStep === 0}>
                Back
              </Button>
              <Button onClick={nextStep} disabled={currentStep === steps.length - 1}>
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
      </div>
    </AppLayout>
  )
}
