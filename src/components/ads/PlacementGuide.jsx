function AlertTriangleIcon () {
  return (
    <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' className='text-amber-500'>
      <path d='M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' />
      <line x1='12' y1='9' x2='12' y2='13' /><line x1='12' y1='17' x2='12.01' y2='17' />
    </svg>
  )
}

export default function PlacementGuide ({ locations }) {
  if (!locations?.length) return null

  return (
    <div className='bg-white border border-neutral-200 rounded-lg shadow-sm px-4 py-4 mt-4'>
      <div className='flex items-center gap-2 mb-3'>
        <div className='w-5 h-5 rounded-full bg-brand-50 flex items-center justify-center'>
          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' className='text-brand-500'>
            <circle cx='12' cy='12' r='10' />
            <line x1='12' y1='16' x2='12' y2='12' />
            <line x1='12' y1='8' x2='12.01' y2='8' />
          </svg>
        </div>
        <h3 className='text-[14px] font-semibold text-neutral-800'>Placement Guide</h3>
      </div>
      <div className='flex flex-col gap-0'>
        {locations.map((loc) => (
          <div key={loc.id} className='flex items-center justify-between py-2 border-b border-neutral-100 last:border-0'>
            <span className='text-[13px] text-neutral-700'>{loc.name}</span>
            <span className='text-[12px] text-neutral-400 font-medium tabular-nums'>
              {loc.width} &times; {loc.height}
            </span>
          </div>
        ))}
      </div>
      <div className='mt-3 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5'>
        <span className='mt-0.5 flex-shrink-0'><AlertTriangleIcon /></span>
        <span className='text-[11px] text-amber-700 leading-relaxed'>
          Upload creatives in correct dimensions. Incorrect sizes may be auto-cropped.
        </span>
      </div>
    </div>
  )
}
