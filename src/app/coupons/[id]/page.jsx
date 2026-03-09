'use client'

import { useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import useDetail from '@/hooks/useDetail'
import useToast from '@/hooks/useToast'
import useMutation from '@/hooks/useMutation'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function formatLabel (value) {
  if (!value || typeof value !== 'string') return '—'
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function CouponDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { data: coupon, isLoading, mutate } = useDetail(ENDPOINTS.promotions.detail, id)
  const [actionLoading, setActionLoading] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const { toast, showToast, dismissToast } = useToast()
  const { mutate: deleteMutate, isLoading: isDeleting } = useMutation('delete')
  const bannerInputRef = useRef(null)

  const stores = coupon?.applicable_stores ?? []
  const merchant = coupon?.merchant ?? {}

  async function handleStatusAction (status) {
    setActionLoading(status)
    try {
      await api.post(ENDPOINTS.promotions.updateStatus(id), { status })
      await mutate()
      showToast({ title: 'Status updated', description: `Coupon status changed to ${formatLabel(status)}` })
    } catch (err) {
      showToast({ title: 'Error', description: err?.response?.data?.message || `Failed to ${status} coupon`, variant: 'error' })
    }
    setActionLoading(null)
  }

  async function handleDelete () {
    try {
      await deleteMutate(ENDPOINTS.promotions.destroy(coupon?.uuid))
      showToast({ title: 'Coupon deleted', description: `${coupon?.name || coupon?.coupon_code} has been removed` })
      setDeleteOpen(false)
      router.push('/coupons')
    } catch (err) {
      showToast({ title: 'Error', description: err?.response?.data?.message || 'Failed to delete coupon', variant: 'error' })
      setDeleteOpen(false)
    }
  }

  async function handleBannerUpload (e) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const formData = new FormData()
      formData.append('banner', file)
      await api.post(ENDPOINTS.promotions.update(id), formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      await mutate()
      showToast({ title: 'Banner uploaded', description: 'Coupon banner updated successfully' })
    } catch (err) {
      showToast({ title: 'Upload failed', description: err?.response?.data?.message || 'Failed to upload banner', variant: 'error' })
    }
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
            <div className='font-mono text-[30px] font-bold text-neutral-900 tracking-[2px] bg-neutral-100 border-2 border-dashed border-neutral-300 px-4.5 py-2 rounded-lg inline-block'>
              {coupon?.coupon_code ?? coupon?.code ?? '—'}
            </div>
            <div className='text-[16px] text-neutral-600 font-medium mt-1'>{coupon?.title ?? coupon?.name ?? '—'}</div>
            <div className='flex items-center gap-2.5 flex-wrap'>
              <span className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold bg-[#DCFCE7] text-[#16A34A]'>
                <span className='w-1.5 h-1.5 rounded-full bg-current' />
                {formatLabel(coupon?.status)}
              </span>
              <span className='text-[12px] text-neutral-500'>ID: {coupon?.coupon_id ?? coupon?.id ?? '—'}</span>
              <span className='text-neutral-300 text-[12px]'>·</span>
              <span className='text-[12px] text-neutral-500'>{merchant.name ?? '—'}</span>
              <span className='text-neutral-300 text-[12px]'>·</span>
              <span className='text-[12px] text-neutral-500'>Created {coupon?.created_at ?? '—'}</span>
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
                onClick={() => handleStatusAction('rejected')}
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
                onClick={() => handleStatusAction('paused')}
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
                <span className='font-display text-[14px] font-semibold text-neutral-900'>Coupon Details</span>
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
                  <div className='font-display text-[22px] font-bold text-neutral-900'>{coupon?.min_spend ?? coupon?.minimum_purchase ?? '—'}</div>
                </div>
                <div>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Max Discount Cap</div>
                  <div className='text-[14px] text-neutral-900'>{coupon?.max_cap_amount ?? coupon?.max_discount_cap ?? '—'}</div>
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
                  <div className='text-[14px] text-neutral-900'>{coupon?.description ?? '—'}</div>
                </div>
                <div className='col-span-2'>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Terms &amp; Conditions</div>
                  <div className='text-[13px] text-neutral-600'>{coupon?.terms_and_conditions ?? coupon?.terms ?? '—'}</div>
                </div>
              </div>
            </div>

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='flex items-center justify-between mb-5'>
                <span className='font-display text-[14px] font-semibold text-neutral-900'>Applicable Stores ({stores.length})</span>
              </div>
              {stores.length === 0 ? (
                <div className='text-[13px] text-neutral-400 text-center py-4'>No specific stores (applies to all)</div>
              ) : (
                <div className='flex flex-wrap gap-2'>
                  {stores.map((store) => (
                    <div key={store.id ?? store.name} className='flex items-center gap-1.5 px-3 py-1.5 bg-[#FAFCFB] border border-neutral-200 rounded-lg text-[12px] font-medium text-neutral-700'>
                      <span className='w-1.5 h-1.5 rounded-full bg-[#16A34A]' />
                      {store.name ?? store}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='font-display text-[14px] font-semibold text-neutral-900 mb-4'>Validity &amp; Schedule</div>
              {[
                { label: 'Start Date', value: coupon?.coupon_start },
                { label: 'End Date', value: coupon?.coupon_expiry },
                { label: 'Usage Cycle', value: coupon?.usage_cycle ? formatLabel(coupon.usage_cycle) : null },
                { label: 'VAT Inclusive', value: coupon?.is_vat_inclusive != null ? (coupon.is_vat_inclusive ? 'Yes' : 'No') : null },
                { label: 'Stackable', value: coupon?.is_stackability != null ? (coupon.is_stackability ? 'Yes' : 'No') : null },
              ].filter(row => row.value != null).map((row) => (
                <div key={row.label} className='flex items-center justify-between py-2.5 border-b border-neutral-100 last:border-0'>
                  <span className='text-[12px] text-neutral-500'>{row.label}</span>
                  <span className='text-[13px] font-semibold text-neutral-900'>{row.value}</span>
                </div>
              ))}
            </div>

            {merchant.name && (
              <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
                <div className='flex items-center justify-between mb-4'>
                  <span className='font-display text-[14px] font-semibold text-neutral-900'>Merchant</span>
                </div>
                <div className='flex items-center gap-3 p-3.5 bg-[#FAFCFB] border border-neutral-100 rounded-lg'>
                  <div className='w-10 h-10 rounded-lg bg-gradient-to-br from-brand-200 to-brand-400 flex items-center justify-center font-display font-bold text-[14px] text-brand-700 flex-shrink-0'>
                    {(merchant.name ?? '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <div className='font-semibold text-[13px] text-neutral-900'>{merchant.name}</div>
                    <div className='text-[11px] text-neutral-400 mt-0.5'>{merchant.category ?? ''}{merchant.plan ? ` · ${merchant.plan}` : ''}</div>
                  </div>
                </div>
              </div>
            )}

            <div className='bg-white border border-neutral-200 rounded-xl p-6 shadow-sm'>
              <div className='flex items-center justify-between mb-4'>
                <span className='font-display text-[14px] font-semibold text-neutral-900'>Coupon Banner</span>
                <button onClick={() => bannerInputRef.current?.click()} className='text-[12px] font-semibold text-brand-600 hover:text-brand-700 no-underline bg-transparent border-none cursor-pointer'>Upload</button>
                <input ref={bannerInputRef} type='file' accept='image/jpeg,image/png' className='hidden' onChange={handleBannerUpload} />
              </div>
              {coupon?.banner_url ? (
                <img src={coupon.banner_url} alt='Coupon banner' className='w-full rounded-lg object-cover' />
              ) : (
                <>
                  <div className='bg-gradient-to-br from-brand-100 to-brand-200 border-2 border-dashed border-brand-300 rounded-lg h-[120px] flex flex-col items-center justify-center gap-1.5 text-brand-600 cursor-pointer' onClick={() => bannerInputRef.current?.click()}>
                    <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>
                    <div className='text-[12px] font-semibold'>Click to upload banner</div>
                    <div className='text-[11px] text-brand-500'>Recommended: 1200 × 400px · JPG or PNG</div>
                  </div>
                  <div className='mt-2.5 text-[12px] text-neutral-400 text-center'>No banner uploaded yet</div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={deleteOpen}
        variant='delete'
        title='Delete Coupon?'
        message={<span>Are you sure you want to delete <strong>{coupon?.name || coupon?.coupon_code}</strong>? This action cannot be undone.</span>}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
