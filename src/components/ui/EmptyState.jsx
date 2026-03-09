export default function EmptyState ({ title = 'No data found', description = 'There are no items to display yet.', action }) {
  return (
    <div className='flex flex-col items-center justify-center py-16 px-6'>
      <div className='w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4'>
        <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-400'>
          <path d='M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7' strokeLinecap='round' strokeLinejoin='round' />
          <path d='M2 17l3.5-3.5a2.12 2.12 0 0 1 3 0L12 17' strokeLinecap='round' strokeLinejoin='round' />
          <path d='M14 15l1.5-1.5a2.12 2.12 0 0 1 3 0L22 17' strokeLinecap='round' strokeLinejoin='round' />
          <line x1='10' y1='8' x2='10' y2='8' strokeLinecap='round' />
        </svg>
      </div>
      <h3 className='font-display text-[15px] font-semibold text-neutral-900 mb-1'>{title}</h3>
      <p className='text-[13px] text-neutral-500 text-center max-w-xs mb-4'>{description}</p>
      {action && action}
    </div>
  )
}
