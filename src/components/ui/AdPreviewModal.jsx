'use client'

import GenericModal from '@/components/ui/GenericModal'
import Button from '@/components/ui/Button'

function AdCard ({ ad }) {
  return (
    <div className='bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm'>
      {ad.image_url ? (
        <img src={ad.image_url} alt={ad.title} className='w-full h-40 object-cover' />
      ) : (
        <div className='w-full h-40 bg-gradient-to-br from-brand-100 to-brand-50 flex items-center justify-center'>
          <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='#6366f1' strokeWidth='1.5'>
            <rect x='3' y='3' width='18' height='18' rx='2' />
            <circle cx='8.5' cy='8.5' r='1.5' />
            <polyline points='21 15 16 10 5 21' />
          </svg>
        </div>
      )}
      <div className='p-4'>
        <div className='text-[11px] font-bold text-brand-600 uppercase tracking-wide mb-1'>
          {ad.merchant_name || 'Sponsored'}
        </div>
        <h3 className='text-[15px] font-bold text-neutral-900 mb-1.5'>{ad.title || 'Ad Title'}</h3>
        <p className='text-[12px] text-neutral-500 leading-relaxed mb-3 line-clamp-2'>
          {ad.description || 'Ad description will appear here. Make it compelling to attract customers.'}
        </p>
        {ad.discount && (
          <div className='inline-flex items-center gap-1.5 bg-success-light text-success rounded-full px-3 py-1 text-[12px] font-bold mb-3'>
            <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
              <polyline points='20 6 9 17 4 12' />
            </svg>
            {ad.discount}
          </div>
        )}
        <button className='w-full h-9 bg-brand-600 hover:bg-brand-700 text-white text-[13px] font-semibold rounded-lg border-none cursor-pointer transition-colors'>
          {ad.cta_text || 'Learn More'}
        </button>
      </div>
    </div>
  )
}

function BannerPreview ({ ad }) {
  return (
    <div className='bg-gradient-to-r from-brand-700 to-brand-500 rounded-xl p-6 flex items-center justify-between gap-4 text-white overflow-hidden relative'>
      <div className='absolute inset-0 opacity-10 bg-gradient-to-br from-white to-transparent' />
      <div className='relative z-10 flex-1 min-w-0'>
        <div className='text-[11px] font-bold text-white/60 uppercase tracking-wide mb-1'>{ad.merchant_name || 'Merchant'}</div>
        <h3 className='text-[18px] font-bold mb-1 truncate'>{ad.title || 'Ad Title'}</h3>
        <p className='text-[12px] text-white/80 line-clamp-1'>{ad.description || 'Ad description'}</p>
      </div>
      {ad.discount && (
        <div className='relative z-10 flex-shrink-0 text-center bg-white/20 rounded-xl p-3'>
          <div className='text-[22px] font-bold'>{ad.discount}</div>
          <div className='text-[10px] text-white/80'>OFF</div>
        </div>
      )}
    </div>
  )
}

const PREVIEW_MODES = [
  { key: 'card', label: 'Card' },
  { key: 'banner', label: 'Banner' },
]

export default function AdPreviewModal ({ open, onClose, ad = {}, onEdit }) {
  return (
    <GenericModal
      open={open}
      onClose={onClose}
      title='Ad Preview'
      description='See how your ad will appear to customers'
      size='md'
      footer={
        <>
          <Button variant='outline' onClick={onClose}>Close</Button>
          {onEdit && (
            <Button onClick={() => { onEdit(); onClose() }}>
              Edit Ad
            </Button>
          )}
        </>
      }
    >
      <div className='space-y-5 mt-2'>
        <div>
          <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-2.5'>Card View</div>
          <div className='max-w-[280px] mx-auto'>
            <AdCard ad={ad} />
          </div>
        </div>

        <div className='border-t border-neutral-100 pt-5'>
          <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-2.5'>Banner View</div>
          <BannerPreview ad={ad} />
        </div>

        <div className='bg-neutral-50 rounded-xl border border-neutral-200 p-4'>
          <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-3'>Ad Details</div>
          <div className='grid grid-cols-2 gap-2 text-[12px]'>
            <div className='flex justify-between gap-2'>
              <span className='text-neutral-500'>Title</span>
              <span className='font-semibold text-neutral-800 truncate'>{ad.title || '—'}</span>
            </div>
            <div className='flex justify-between gap-2'>
              <span className='text-neutral-500'>Merchant</span>
              <span className='font-semibold text-neutral-800 truncate'>{ad.merchant_name || '—'}</span>
            </div>
            <div className='flex justify-between gap-2'>
              <span className='text-neutral-500'>Status</span>
              <span className='font-semibold text-brand-600'>{ad.status || 'Draft'}</span>
            </div>
            <div className='flex justify-between gap-2'>
              <span className='text-neutral-500'>Discount</span>
              <span className='font-semibold text-success'>{ad.discount || 'None'}</span>
            </div>
          </div>
        </div>
      </div>
    </GenericModal>
  )
}
