export default function CouponPreview ({
  bannerSrc,
  title,
  description,
  discountLabel,
  availabilityText,
  couponsLeft,
  validRange,
  terms
}) {
  return (
    <div className='bg-white rounded-xl overflow-hidden'>
      <div className='p-4 pb-0 flex justify-center'>
        <div className='relative w-[320px] h-[200px] rounded-xl overflow-hidden bg-gradient-to-br from-brand-800 to-brand-600'>
          {bannerSrc
            ? <img src={bannerSrc} alt='Coupon banner' className='absolute inset-0 w-full h-full object-cover' />
            : (
              <>
                <div className='absolute top-0 right-0 w-28 h-28 rounded-full bg-white/10 -mr-10 -mt-10' />
                <div className='absolute bottom-0 left-4 w-14 h-14 rounded-full bg-white/10 -mb-6' />
                <div className='absolute inset-0 flex items-center justify-center'>
                  <svg width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.25)' strokeWidth='1.5'>
                    <rect x='3' y='3' width='18' height='18' rx='2' />
                    <circle cx='8.5' cy='8.5' r='1.5' />
                    <polyline points='21 15 16 10 5 21' />
                  </svg>
                </div>
              </>
              )}

          <div className='absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#E8453C] text-white text-[10px] font-bold tracking-wide flex items-center gap-1'>
            <svg width='10' height='10' viewBox='0 0 24 24' fill='currentColor'><path d='M12 23c0-3.59 3.04-5.64 3.43-7.83A6.97 6.97 0 0 1 17 10c0-4.42-3.58-8-8-8-.78 0-1.53.12-2.24.33C9.05 4.6 11 7.08 11 10c0 1.63-.56 3.13-1.49 4.32C8.67 15.53 8 17.24 8 19c0 1.1.22 2.15.62 3.11.4-.94.97-1.8 1.69-2.54A8.18 8.18 0 0 1 12 23z'/><path d='M5 19c0-1.76.67-3.37 1.78-4.58C7.56 13.48 8 12.28 8 11c0-1.07-.25-2.08-.7-2.97C5.3 9.55 4 11.63 4 14c0 1.86.68 3.56 1.8 4.88.12.04.2.12.2.12z'/></svg>
            Hot Deals
          </div>

          <div className='absolute top-3 right-3'>
            <svg width='20' height='20' viewBox='0 0 24 24' fill='#fff' stroke='#fff' strokeWidth='1'>
              <path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z' />
            </svg>
          </div>

          <div className='absolute bottom-3 left-3 flex items-center gap-2'>
            <div className='w-6 h-6 rounded-full bg-white/90 flex items-center justify-center'>
              <svg width='12' height='12' viewBox='0 0 24 24' fill='#195C4E'><path d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z'/></svg>
            </div>
            <div className='text-white text-[11px] font-semibold leading-tight max-w-[140px]'>
              {title || 'Celebrate your Birthday with cool treats!'}
            </div>
          </div>

          <div className='absolute bottom-3 right-3 px-4 py-1.5 rounded-md bg-brand-600 text-white text-[11px] font-bold uppercase tracking-wide'>
            Use Now
          </div>
        </div>
      </div>

      <div className='p-4'>
        <div className='mb-4'>
          <div className='text-[13px] font-bold text-neutral-900 mb-0.5'>Details</div>
          <div className='text-[13px] font-semibold text-neutral-800 mb-0.5'>{title || 'Coupon Title'}</div>
          <div className='text-[12px] text-neutral-500 leading-relaxed'>{description || 'Coupon description will appear here.'}</div>
        </div>

        <div className='space-y-2 mb-4'>
          {availabilityText && (
            <div className='flex items-center gap-2.5 text-[12px] text-neutral-600'>
              <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='2'><circle cx='12' cy='12' r='10' /><polyline points='12 6 12 12 16 14' /></svg>
              {availabilityText}
            </div>
          )}
          {couponsLeft != null && (
            <div className='flex items-center gap-2.5 text-[12px] text-neutral-600'>
              <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='2'>
                <path d='M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z' />
              </svg>
              {couponsLeft} coupons left
            </div>
          )}
          <div className='flex items-center gap-2.5 text-[12px] text-neutral-600'>
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='2'>
              <rect x='1' y='4' width='22' height='16' rx='2' ry='2' /><line x1='1' y1='10' x2='23' y2='10' />
            </svg>
            <span>Pay with</span>
            <div className='flex items-center gap-1.5'>
              <div className='w-4 h-4 rounded-full bg-white border border-neutral-200 flex items-center justify-center'>
                <span className='text-[7px] font-bold' style={{ color: '#4285F4' }}>G</span>
              </div>
              <div className='px-1.5 py-0.5 rounded bg-[#1A1F71] text-white text-[8px] font-bold leading-none'>VISA</div>
              <div className='flex items-center'>
                <div className='w-3.5 h-3.5 rounded-full bg-[#EB001B] -mr-1.5' />
                <div className='w-3.5 h-3.5 rounded-full bg-[#F79E1B]' />
              </div>
            </div>
          </div>
        </div>

        {validRange && (
          <div className='mb-4'>
            <div className='text-[13px] font-bold text-neutral-900 mb-0.5'>Validity period</div>
            <div className='text-[12px] text-neutral-500'>{validRange}</div>
          </div>
        )}

        {terms && terms.filter((t) => t.trim()).length > 0 && (
          <div>
            <div className='text-[13px] font-bold text-neutral-900 mb-2'>Terms to available the coupon</div>
            <ol className='list-decimal list-inside space-y-1 text-[12px] text-neutral-500 leading-relaxed m-0 p-0'>
              {terms.filter((t) => t.trim()).map((term, i) => (
                <li key={i}>{term}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  )
}
