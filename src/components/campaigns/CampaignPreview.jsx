export default function CampaignPreview ({ media, campaignName }) {
  const imageUrl = media?.campaign_image?.url || media?.url || null
  const isLottie = media?.campaign_image?.is_lottie || false

  if (!imageUrl) {
    return (
      <div className='bg-white rounded-xl border border-neutral-200 p-5'>
        <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Creative</div>
        <div className='border-2 border-dashed border-neutral-200 rounded-lg h-[200px] flex flex-col items-center justify-center gap-2'>
          <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-300'>
            <rect x='3' y='3' width='18' height='18' rx='2' ry='2' />
            <circle cx='8.5' cy='8.5' r='1.5' />
            <polyline points='21 15 16 10 5 21' />
          </svg>
          <span className='text-[12px] text-neutral-400'>No creative uploaded</span>
        </div>
      </div>
    )
  }

  return (
    <div className='bg-white rounded-xl border border-neutral-200 p-5'>
      <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Creative</div>

      {isLottie
        ? (
          <div className='border border-neutral-200 rounded-lg p-4 flex items-center gap-3 bg-neutral-50'>
            <div className='w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0'>
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-purple-600'>
                <polygon points='5 3 19 12 5 21 5 3' />
              </svg>
            </div>
            <div>
              <div className='text-[13px] font-semibold text-neutral-800'>Lottie Animation</div>
              <div className='text-[11px] text-neutral-400'>Animated campaign creative</div>
            </div>
          </div>
          )
        : (
          <div className='relative group'>
            <img
              src={imageUrl}
              alt={campaignName || 'Campaign banner'}
              className='w-full h-auto rounded-lg border border-neutral-200 max-h-[300px] object-contain bg-neutral-50'
            />
            <div className='absolute bottom-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity'>
              Campaign Banner
            </div>
          </div>
          )}
    </div>
  )
}
