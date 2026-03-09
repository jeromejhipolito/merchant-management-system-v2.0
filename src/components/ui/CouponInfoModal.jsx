'use client'

import GenericModal from '@/components/ui/GenericModal'
import Button from '@/components/ui/Button'

export default function CouponInfoModal ({ open, onClose, coupon }) {
  if (!coupon) return null

  return (
    <GenericModal
      open={open}
      onClose={onClose}
      title='Coupon Details'
      description={coupon.title || coupon.name || 'Coupon Information'}
      icon={
        <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
          <path d='M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4' />
          <path d='M4 6v12c0 1.1.9 2 2 2h14v-4' />
          <path d='M18 12a2 2 0 0 0 0 4h4v-4z' />
        </svg>
      }
      footer={<Button onClick={onClose}>Close</Button>}
    >
      <div className='space-y-4 mt-2'>
        <div className='grid grid-cols-2 gap-3'>
          <div>
            <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Code</div>
            <div className='font-mono text-[14px] font-bold text-neutral-900 tracking-[1px]'>{coupon.code || '—'}</div>
          </div>
          <div>
            <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Discount</div>
            <div className='text-[14px] font-bold text-brand-600'>
              {coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `₱${coupon.discount_value}`}
            </div>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <div>
            <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Valid From</div>
            <div className='text-[13px] text-neutral-700'>{coupon.start_date || '—'}</div>
          </div>
          <div>
            <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Valid Until</div>
            <div className='text-[13px] text-neutral-700'>{coupon.end_date || '—'}</div>
          </div>
        </div>

        {coupon.minimum_purchase && (
          <div>
            <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Min. Purchase</div>
            <div className='text-[13px] text-neutral-700'>₱{coupon.minimum_purchase}</div>
          </div>
        )}

        {coupon.terms && (
          <div>
            <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400 mb-1'>Terms &amp; Conditions</div>
            <div className='text-[13px] text-neutral-600 leading-relaxed'>{coupon.terms}</div>
          </div>
        )}

        {coupon.status && (
          <div className='flex items-center gap-2'>
            <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-400'>Status</div>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              coupon.status === 'active' ? 'bg-[#DCFCE7] text-[#16A34A]'
                : coupon.status === 'expired' ? 'bg-neutral-100 text-neutral-500'
                  : 'bg-[#FEF3C7] text-[#D97706]'
            }`}>
              <span className='w-1.5 h-1.5 rounded-full bg-current' />
              {coupon.status}
            </span>
          </div>
        )}
      </div>
    </GenericModal>
  )
}
