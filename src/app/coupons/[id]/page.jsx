'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import StatusBadge from '@/components/ui/StatusBadge'
import CouponCodesSection from '@/components/coupons/CouponCodesSection'
import useDetail from '@/hooks/useDetail'
import useToast from '@/hooks/useToast'
import useMutation from '@/hooks/useMutation'
import api from '@/lib/api'
import ActivityTimeline from '@/components/ui/ActivityTimeline'
import { ENDPOINTS } from '@/lib/endpoints'

function formatLabel (value) {
  if (!value || typeof value !== 'string') return '—'
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function formatDate (dateStr) {
  if (!dateStr) return '—'
  const cleaned = String(dateStr).trim().split(' ')[0]
  const d = new Date(cleaned + 'T00:00:00')
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatCurrency (value) {
  if (value == null || value === '' || value === undefined) return '—'
  const num = Number(value)
  if (isNaN(num)) return value
  return `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function PillList ({ items, displayKey = 'name', limit = 10 }) {
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? items : items.slice(0, limit)
  return (
    <div>
      <div className='flex flex-wrap gap-2'>
        {visible.map((item) => (
          <span key={item.id} className='inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-medium bg-brand-50 text-brand-700 border border-brand-200'>
            {item[displayKey]}
          </span>
        ))}
      </div>
      {items.length > limit && (
        <button
          type='button'
          onClick={() => setShowAll(!showAll)}
          className='mt-2 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-0 cursor-pointer p-0 transition-colors'
        >
          {showAll ? 'Show less' : `See more (${items.length - limit} more)`}
        </button>
      )}
    </div>
  )
}

export default function CouponDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { data: coupon, isLoading, mutate } = useDetail((id) => `${ENDPOINTS.promotions.detail(id)}?include=applicableMerchants`, id)
  const [actionLoading, setActionLoading] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deactivateOpen, setDeactivateOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const { toast, showToast, dismissToast } = useToast()
  const { mutate: deleteMutate, isLoading: isDeleting } = useMutation('delete')
  useEffect(() => {
    mutate()
  }, [])

  const stores = coupon?.applicableMerchants ?? []
  const primaryMerchant = stores[0] ?? {}

  async function handleStatusAction (status) {
    setActionLoading(status)
    try {
      await api.post(ENDPOINTS.promotions.updateStatus(id), { status })
      await mutate()
      showToast({ title: 'Status updated', description: `Coupon status changed to ${formatLabel(status)}` })
    } catch (err) {
      showToast({ title: 'Error', description: err?.message || err?.response?.data?.message || `Failed to ${status} coupon`, variant: 'error' })
    }
    setActionLoading(null)
  }

  async function handleDeactivate () {
    setDeactivateOpen(false)
    await handleStatusAction('paused')
  }

  async function handleReject () {
    setRejectOpen(false)
    await handleStatusAction('rejected')
  }

  async function handleDelete () {
    try {
      await deleteMutate(ENDPOINTS.promotions.destroy(coupon?.uuid))
      showToast({ title: 'Coupon deleted', description: `${coupon?.name || coupon?.coupon_code} has been removed` })
      setDeleteOpen(false)
      router.push('/coupons')
    } catch (err) {
      showToast({ title: 'Error', description: err?.message || err?.response?.data?.message || 'Failed to delete coupon', variant: 'error' })
      setDeleteOpen(false)
    }
  }


  if (isLoading) {
    return (
      <AppLayout breadcrumbs={['Management', 'Coupons', 'Coupon Detail']}>
        <div className='pb-4'>
          <div className='h-4 w-32 bg-neutral-200 rounded animate-pulse mb-5' />
          <div className='flex items-start justify-between mb-7 gap-4'>
            <div className='flex flex-col gap-2'>
              <div className='h-12 w-64 bg-neutral-200 rounded-lg animate-pulse' />
              <div className='h-5 w-48 bg-neutral-200 rounded animate-pulse' />
              <div className='h-4 w-72 bg-neutral-200 rounded animate-pulse' />
            </div>
            <div className='flex gap-2'>
              <div className='h-9 w-20 bg-neutral-200 rounded-lg animate-pulse' />
              <div className='h-9 w-20 bg-neutral-200 rounded-lg animate-pulse' />
            </div>
          </div>
          <div className='grid grid-cols-[3fr_2fr] gap-6 items-start max-[1200px]:grid-cols-1'>
            <div className='flex flex-col gap-5'>
              <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
                <div className='h-5 w-32 bg-neutral-200 rounded animate-pulse mb-5' />
                <div className='grid grid-cols-2 gap-4'>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i}>
                      <div className='h-3 w-24 bg-neutral-200 rounded animate-pulse mb-2' />
                      <div className='h-5 w-32 bg-neutral-200 rounded animate-pulse' />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className='flex flex-col gap-5'>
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
        </div>
      </AppLayout>
    )
  }

  if (!coupon) {
    return (
      <AppLayout breadcrumbs={['Management', 'Coupons', 'Not Found']}>
        <div className='flex flex-col items-center justify-center py-20 gap-4'>
          <div className='w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center'>
            <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' className='text-neutral-400'>
              <circle cx='12' cy='12' r='10' />
              <line x1='12' y1='8' x2='12' y2='12' />
              <line x1='12' y1='16' x2='12.01' y2='16' />
            </svg>
          </div>
          <h2 className='text-[18px] font-semibold text-neutral-900'>Coupon Not Found</h2>
          <p className='text-[14px] text-neutral-500'>The coupon you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Button variant='outline' onClick={() => router.push('/coupons')}>Back to Coupons</Button>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Management', 'Coupons', 'Coupon Detail']}>
      <div className='pb-4'>
        <button onClick={() => router.push('/coupons')} className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 bg-transparent border-none cursor-pointer p-0'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Coupons
        </button>

        <div className='flex items-start justify-between mb-7 gap-4'>
          <div className='flex flex-col gap-2'>
            <h1 className='font-mono text-[30px] font-bold text-neutral-900 tracking-[2px] bg-neutral-100 border-2 border-dashed border-neutral-300 px-4.5 py-2 rounded-lg inline-block m-0'>
              {coupon?.coupon_code ?? coupon?.code ?? '—'}
            </h1>
            <div className='text-[16px] text-neutral-600 font-medium mt-1'>{coupon?.title ?? coupon?.name ?? '—'}</div>
            <div className='flex items-center gap-2.5 flex-wrap'>
              <StatusBadge status={coupon?.status} />
              <span className='text-[12px] text-neutral-500'>ID: {coupon?.coupon_id ?? coupon?.id ?? '—'}</span>
              <span className='text-neutral-300 text-[12px]'>·</span>
              <span className='text-[12px] text-neutral-500'>{stores.map((m) => m.name).join(', ') || '—'}</span>
              <span className='text-neutral-300 text-[12px]'>·</span>
              <span className='text-[12px] text-neutral-500'>Created {formatDate(coupon?.created_at)}</span>
            </div>
          </div>
          <div className='flex items-center gap-2 flex-shrink-0'>
            <Button variant='outline' onClick={() => router.push(`/coupons/${id}/edit`)} icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z'/></svg>}>Edit</Button>
            {(coupon?.status === 'pending' || coupon?.status === 'draft') && (
              <button
                onClick={() => handleStatusAction('under_review')}
                disabled={actionLoading === 'under_review'}
                className='inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#2563EB] text-white cursor-pointer border-none hover:bg-[#1D4ED8] disabled:opacity-50'
              >
                <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/><circle cx='12' cy='12' r='3'/></svg>
                {actionLoading === 'under_review' ? 'Submitting...' : 'Submit for Review'}
              </button>
            )}
            {coupon?.status === 'under_review' && (
              <button
                onClick={() => handleStatusAction('approved')}
                disabled={actionLoading === 'approved'}
                className='inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#16A34A] text-white cursor-pointer border-none hover:bg-[#15803D] disabled:opacity-50'
              >
                <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12' /></svg>
                {actionLoading === 'approved' ? 'Approving...' : 'Approve'}
              </button>
            )}
            {coupon?.status !== 'rejected' && coupon?.status !== 'deleted' && (
              <button
                onClick={() => setRejectOpen(true)}
                disabled={actionLoading === 'rejected'}
                className='inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-semibold bg-transparent text-red-600 border border-red-500 cursor-pointer hover:bg-red-50 disabled:opacity-50'
              >
                <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                {actionLoading === 'rejected' ? 'Rejecting...' : 'Reject'}
              </button>
            )}
            {(coupon?.status === 'approved' || coupon?.status === 'running' || coupon?.status === 'scheduled') && (
              <Button
                variant='outline'
                onClick={() => setDeactivateOpen(true)}
                disabled={actionLoading === 'paused'}
                icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><circle cx='12' cy='12' r='10'/><line x1='4.93' y1='4.93' x2='19.07' y2='19.07'/></svg>}
              >
                {actionLoading === 'paused' ? 'Deactivating...' : 'Deactivate'}
              </Button>
            )}
            {coupon?.status === 'paused' && (
              <Button
                variant='action'
                onClick={() => handleStatusAction('continue')}
                disabled={actionLoading === 'continue'}
                icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><polygon points='5 3 19 12 5 21 5 3'/></svg>}
              >
                {actionLoading === 'continue' ? 'Resuming...' : 'Resume'}
              </Button>
            )}
            <Button
              variant='outline'
              onClick={() => setDeleteOpen(true)}
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'><polyline points='3 6 5 6 21 6'/><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'/></svg>}
            >
              Delete
            </Button>
          </div>
        </div>

        <div className='grid grid-cols-[3fr_2fr] gap-6 items-start max-[1200px]:grid-cols-1'>
          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='flex items-center justify-between mb-5'>
                <h2 className='font-display text-[14px] font-semibold text-neutral-900 m-0'>Coupon Details</h2>
                <button onClick={() => router.push(`/coupons/${id}/edit`)} className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 no-underline bg-transparent border-none cursor-pointer'>Edit</button>
              </div>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Coupon Code</div>
                  <div className='font-mono text-[16px] font-bold text-neutral-900 tracking-[1px]'>{coupon?.coupon_code ?? coupon?.code ?? '—'}</div>
                </div>
                <div>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Discount Type</div>
                  <span className='inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#DBEAFE] text-[#1D4ED8]'>{formatLabel(coupon?.discount_type)}</span>
                </div>
                <div>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Discount Value</div>
                  <div className='font-display text-[22px] font-bold text-[#16A34A]'>
                    {coupon?.discount_value ?? '—'}
                    {coupon?.discount_type === 'percentage' ? '%' : coupon?.discount_type === 'fixed_amount' ? ' PHP' : ''}
                  </div>
                </div>
                <div>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Minimum Purchase</div>
                  <div className='font-display text-[22px] font-bold text-neutral-900'>{formatCurrency(coupon?.min_spend ?? coupon?.minimum_purchase)}</div>
                </div>
                <div>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Max Discount Cap</div>
                  <div className='text-[14px] text-neutral-900'>{formatCurrency(coupon?.max_cap_amount ?? coupon?.max_discount_cap)}</div>
                </div>
                <div>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Total Usage Limit</div>
                  <div className='text-[14px] text-neutral-900'>{coupon?.number_of_coupons ? `${coupon.number_of_coupons} coupons` : 'Unlimited'}</div>
                </div>
                <div className='col-span-2'>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Coupon Title</div>
                  <div className='text-[14px] text-neutral-900'>{coupon?.title ?? coupon?.name ?? '—'}</div>
                </div>
                <div className='col-span-2'>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Description</div>
                  <div className='text-[14px] text-neutral-900 whitespace-pre-wrap'>{coupon?.description ?? '—'}</div>
                </div>
                <div className='col-span-2'>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Terms &amp; Conditions</div>
                  <div className='text-[13px] text-neutral-600 whitespace-pre-wrap'>{coupon?.terms_and_conditions ?? coupon?.terms ?? '—'}</div>
                </div>
              </div>
            </div>

          </div>

          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <h2 className='font-display text-[14px] font-semibold text-neutral-900 mb-4 m-0'>Validity &amp; Schedule</h2>
              {[
                { label: 'Start Date', value: coupon?.coupon_start ? formatDate(coupon.coupon_start) : null },
                { label: 'End Date', value: coupon?.coupon_expiry ? formatDate(coupon.coupon_expiry) : null },
                { label: 'Usage Cycle', value: coupon?.usage_cycle ? formatLabel(coupon.usage_cycle) : null },
                { label: 'Stackable', value: coupon?.is_stackability != null ? (coupon.is_stackability ? 'Yes' : 'No') : null },
              ].filter(row => row.value != null).map((row) => (
                <div key={row.label} className='flex items-center justify-between py-2.5 border-b border-neutral-100 last:border-0'>
                  <span className='text-[12px] text-neutral-500'>{row.label}</span>
                  <span className='text-[13px] font-semibold text-neutral-900'>{row.value}</span>
                </div>
              ))}
            </div>

            {stores.length > 0 && (() => {
              const orgs = {}
              stores.forEach((m) => {
                const orgName = m.business_organization_name || 'Unknown'
                const orgId = m.business_organization_id || 'none'
                const orgUuid = m.business_organization_uuid || orgId
                if (!orgs[orgId]) orgs[orgId] = { name: orgName, uuid: orgUuid, merchants: [] }
                orgs[orgId].merchants.push(m)
              })
              return Object.entries(orgs).map(([orgId, org]) => (
                <div key={orgId} className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
                  <div className='flex items-center justify-between mb-4'>
                    <h2 className='font-display text-[14px] font-semibold text-neutral-900 m-0'>Business Organization</h2>
                  </div>
                  <div
                    onClick={() => router.push(`/business/${org.uuid}`)}
                    className='flex items-center gap-3 p-3.5 bg-[#FAFCFB] border border-neutral-100 rounded-lg mb-3 cursor-pointer hover:bg-brand-50/40 hover:border-brand-200 transition-colors'
                  >
                    <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-brand-200 to-brand-400 flex items-center justify-center font-display font-bold text-[14px] text-brand-700 flex-shrink-0'>
                      {(org.name ?? '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </div>
                    <div className='font-semibold text-[13px] text-neutral-900 flex-1'>{org.name}</div>
                    <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-neutral-400 flex-shrink-0'><polyline points='9 18 15 12 9 6' /></svg>
                  </div>
                  <div className='text-[12px] font-medium text-neutral-500 mb-2'>Applicable Stores ({org.merchants.length})</div>
                  <PillList items={org.merchants} />
                </div>
              ))
            })()}

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <h2 className='font-display text-[14px] font-semibold text-neutral-900 mb-4'>Coupon Preview</h2>
              <div className='bg-gradient-to-br from-brand-50 to-[#E8F5EC] border border-brand-200 rounded-xl overflow-hidden'>
                {(coupon?.banner_url || coupon?.banner) && (
                  <img src={coupon.banner_url || coupon.banner} alt='Coupon banner' className='w-full h-[140px] object-cover' />
                )}
                <div className='p-4'>
                  <div className='flex items-start justify-between gap-3 mb-3'>
                    <div className='flex-1 min-w-0'>
                      <div className='text-[15px] font-bold text-neutral-900 truncate'>{coupon?.title ?? coupon?.name ?? '—'}</div>
                      <div className='text-[12px] text-neutral-500 mt-0.5 line-clamp-2'>{coupon?.description ?? ''}</div>
                    </div>
                    <div className='flex-shrink-0 text-right'>
                      <div className='text-[24px] font-bold text-[#16A34A] leading-tight'>
                        {coupon?.discount_type === 'percentage'
                          ? `${coupon?.discount_value ?? 0}%`
                          : formatCurrency(coupon?.discount_value)}
                      </div>
                      <div className='text-[10px] uppercase tracking-wider text-neutral-400 font-semibold'>
                        {coupon?.discount_type === 'percentage' ? 'off' : 'discount'}
                      </div>
                    </div>
                  </div>
                  <div className='flex items-center gap-2 mb-3'>
                    <div className='font-mono text-[13px] font-bold text-brand-700 bg-white border border-dashed border-brand-300 rounded-md px-3 py-1.5 tracking-[1.5px]'>
                      {coupon?.coupon_code ?? coupon?.code ?? '—'}
                    </div>
                    <StatusBadge status={coupon?.status} />
                  </div>
                  <div className='flex items-center gap-4 text-[11px] text-neutral-400'>
                    {coupon?.min_spend && (
                      <span>Min. spend {formatCurrency(coupon.min_spend)}</span>
                    )}
                    {coupon?.coupon_start && coupon?.coupon_expiry && (
                      <span>{formatDate(coupon.coupon_start)} — {formatDate(coupon.coupon_expiry)}</span>
                    )}
                  </div>
                  {stores.length > 0 && (
                    <div className='flex items-center gap-1.5 mt-2.5 text-[11px] text-neutral-400'>
                      <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'><path d='M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z' /><polyline points='9 22 9 12 15 12 15 22' /></svg>
                      {stores.length === 1 ? stores[0].name : `${stores.length} stores`}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className='mt-6'>
          <CouponCodesSection promotionId={id} showToast={showToast} />
        </div>

        <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm mt-6'>
          <div className='text-[14px] font-semibold text-neutral-900 mb-4 font-display'>Activity History</div>
          <ActivityTimeline modelType='coupon' modelId={id} maxItems={10} />
        </div>
      </div>

      <Modal
        open={deactivateOpen}
        variant='confirm'
        title='Deactivate Coupon?'
        message={<span>Are you sure you want to deactivate <strong>{coupon?.name || coupon?.coupon_code}</strong>? The coupon will stop being available to customers.</span>}
        onClose={() => setDeactivateOpen(false)}
        onConfirm={handleDeactivate}
        isLoading={actionLoading === 'paused'}
        confirmLabel='Deactivate'
        confirmColor='red'
      />

      <Modal
        open={rejectOpen}
        variant='confirm'
        title='Reject Coupon?'
        message={<span>Are you sure you want to reject <strong>{coupon?.name || coupon?.coupon_code}</strong>? This will mark the coupon as rejected.</span>}
        onClose={() => setRejectOpen(false)}
        onConfirm={handleReject}
        isLoading={actionLoading === 'rejected'}
        confirmLabel='Reject'
        confirmColor='red'
      />

      <Modal
        open={deleteOpen}
        variant='delete'
        title='Delete Coupon?'
        message={<span>Are you sure you want to delete <strong>{coupon?.name || coupon?.coupon_code}</strong>? This action cannot be undone.</span>}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
        confirmText={coupon?.coupon_code}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
