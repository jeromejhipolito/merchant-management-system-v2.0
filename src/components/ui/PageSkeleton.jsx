export default function PageSkeleton ({ rows = 5 }) {
  return (
    <div className='animate-pulse space-y-6'>
      <div className='h-7 bg-neutral-200 rounded-lg w-48' />
      <div className='grid grid-cols-4 gap-4'>
        {[...Array(4)].map((_, i) => (
          <div key={i} className='h-20 bg-neutral-100 rounded-xl' />
        ))}
      </div>
      <div className='bg-white border border-neutral-200 rounded-xl overflow-hidden'>
        <div className='h-11 bg-neutral-50 border-b border-neutral-100' />
        {[...Array(rows)].map((_, i) => (
          <div key={i} className='h-14 border-b border-neutral-50 flex items-center gap-4 px-5'>
            <div className='h-3.5 bg-neutral-100 rounded w-1/6' />
            <div className='h-3.5 bg-neutral-100 rounded w-1/4' />
            <div className='h-3.5 bg-neutral-100 rounded w-1/5' />
            <div className='h-3.5 bg-neutral-100 rounded w-1/6' />
          </div>
        ))}
      </div>
    </div>
  )
}
