export default function ErrorState ({ message = 'Something went wrong', onRetry }) {
  return (
    <div className='flex flex-col items-center justify-center py-16 px-6'>
      <div className='w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4'>
        <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-red-500'>
          <circle cx='12' cy='12' r='10' />
          <line x1='15' y1='9' x2='9' y2='15' />
          <line x1='9' y1='9' x2='15' y2='15' />
        </svg>
      </div>
      <h3 className='font-display text-[15px] font-semibold text-neutral-900 mb-1'>Error</h3>
      <p className='text-[13px] text-neutral-500 text-center max-w-xs mb-4'>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className='inline-flex items-center gap-1.5 h-8 px-4 bg-brand-600 text-white text-[12px] font-semibold rounded-lg hover:bg-brand-700 transition-colors cursor-pointer'
        >
          Try Again
        </button>
      )}
    </div>
  )
}
