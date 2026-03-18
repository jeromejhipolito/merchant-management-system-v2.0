function CheckIcon () {
  return (
    <svg width='20' height='20' viewBox='0 0 24 24' fill='currentColor' stroke='white' strokeWidth='2'>
      <circle cx='12' cy='12' r='10' />
      <polyline points='9 12 11.5 14.5 16 9.5' fill='none' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

const PLACEMENT_THUMBNAILS = {
  web_top_banner: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='0' y='0' width='280' height='120' rx='4' fill='#f8f8f8' />
      <rect x='10' y='8' width='260' height='28' rx='3' fill={active ? '#d1fae5' : '#e5e5e5'} stroke={active ? '#10b981' : 'none'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
      <rect x='10' y='44' width='80' height='68' rx='2' fill='#e5e5e5' />
      <rect x='100' y='44' width='170' height='68' rx='2' fill='#e5e5e5' />
    </svg>
  ),
  web_main_hero: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='0' y='0' width='280' height='120' rx='4' fill='#f8f8f8' />
      <rect x='10' y='8' width='260' height='14' rx='2' fill='#e5e5e5' />
      <rect x='10' y='28' width='260' height='34' rx='3' fill={active ? '#d1fae5' : '#e5e5e5'} stroke={active ? '#10b981' : 'none'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
      <rect x='10' y='70' width='120' height='42' rx='2' fill='#e5e5e5' />
      <rect x='140' y='70' width='130' height='42' rx='2' fill='#e5e5e5' />
    </svg>
  ),
  web_side_banner: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='0' y='0' width='280' height='120' rx='4' fill='#f8f8f8' />
      <rect x='10' y='8' width='260' height='14' rx='2' fill='#e5e5e5' />
      <rect x='10' y='28' width='28' height='84' rx='3' fill={active ? '#d1fae5' : '#e5e5e5'} stroke={active ? '#10b981' : 'none'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
      <rect x='46' y='28' width='224' height='38' rx='2' fill='#e5e5e5' />
      <rect x='46' y='74' width='224' height='38' rx='2' fill='#e5e5e5' />
    </svg>
  ),
  web_popup: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='0' y='0' width='280' height='120' rx='4' fill='#f8f8f8' />
      <rect x='10' y='8' width='260' height='14' rx='2' fill='#e5e5e5' />
      <rect x='10' y='28' width='260' height='84' rx='2' fill='#e5e5e5' />
      <rect x='100' y='20' width='80' height='80' rx='4' fill={active ? '#d1fae5' : '#d4d4d4'} stroke={active ? '#10b981' : '#a3a3a3'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
    </svg>
  ),
  mobile_main: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='90' y='4' width='100' height='112' rx='8' fill='#f8f8f8' stroke='#d4d4d4' strokeWidth='1' />
      <rect x='96' y='16' width='88' height='44' rx='3' fill={active ? '#d1fae5' : '#e5e5e5'} stroke={active ? '#10b981' : 'none'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
      <rect x='96' y='66' width='88' height='12' rx='2' fill='#e5e5e5' />
      <rect x='96' y='82' width='88' height='12' rx='2' fill='#e5e5e5' />
      <rect x='96' y='98' width='88' height='12' rx='2' fill='#e5e5e5' />
    </svg>
  ),
  mobile_top: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='90' y='4' width='100' height='112' rx='8' fill='#f8f8f8' stroke='#d4d4d4' strokeWidth='1' />
      {/* Map area */}
      <rect x='96' y='14' width='88' height='44' rx='2' fill='#dbeafe' />
      <circle cx='130' cy='32' r='4' fill='#ef4444' />
      <circle cx='148' cy='38' r='3' fill='#3b82f6' />
      <circle cx='118' cy='42' r='3' fill='#3b82f6' />
      {/* Ad banner between map and list */}
      <rect x='96' y='62' width='88' height='16' rx='2' fill={active ? '#d1fae5' : '#e5e5e5'} stroke={active ? '#10b981' : 'none'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
      {/* Places list below */}
      <rect x='96' y='82' width='88' height='8' rx='1' fill='#e5e5e5' />
      <rect x='96' y='94' width='88' height='8' rx='1' fill='#e5e5e5' />
      {/* Bottom nav */}
      <rect x='96' y='106' width='88' height='6' rx='1' fill='#d4d4d4' />
    </svg>
  ),
  mobile_inner_details: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='90' y='4' width='100' height='112' rx='8' fill='#f8f8f8' stroke='#d4d4d4' strokeWidth='1' />
      {/* Header bar */}
      <rect x='96' y='14' width='88' height='10' rx='1' fill='#e5e5e5' />
      {/* Receipt/detail content */}
      <rect x='100' y='28' width='80' height='6' rx='1' fill='#e5e5e5' />
      <rect x='100' y='38' width='60' height='5' rx='1' fill='#e5e5e5' />
      <rect x='100' y='47' width='70' height='5' rx='1' fill='#e5e5e5' />
      <line x1='100' y1='56' x2='176' y2='56' stroke='#e5e5e5' strokeWidth='1' />
      <rect x='100' y='60' width='50' height='5' rx='1' fill='#e5e5e5' />
      <rect x='100' y='69' width='65' height='5' rx='1' fill='#e5e5e5' />
      {/* Ad banner inside receipt — 300x250 (1.2:1) */}
      <rect x='98' y='76' width='84' height='26' rx='2' fill={active ? '#d1fae5' : '#e5e5e5'} stroke={active ? '#10b981' : 'none'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
      {/* Bottom nav */}
      <rect x='96' y='106' width='88' height='6' rx='1' fill='#d4d4d4' />
    </svg>
  ),
  mobile_popup: ({ active }) => (
    <svg viewBox='0 0 280 120' className='w-full h-full'>
      <rect x='90' y='4' width='100' height='112' rx='8' fill='#f8f8f8' stroke='#d4d4d4' strokeWidth='1' />
      <rect x='96' y='16' width='88' height='90' rx='2' fill='#e5e5e5' />
      <rect x='112' y='24' width='56' height='67' rx='4' fill={active ? '#d1fae5' : '#d4d4d4'} stroke={active ? '#10b981' : '#a3a3a3'} strokeWidth='1.5' strokeDasharray={active ? '4 2' : 'none'} />
    </svg>
  ),
}

const SLUG_TO_THUMBNAIL = {
  web_top_banner: 'web_top_banner',
  web_main_hero: 'web_main_hero',
  web_side_banner: 'web_side_banner',
  web_popup: 'web_popup',
  mobile_main: 'mobile_main',
  mobile_top: 'mobile_top',
  mobile_inner_details: 'mobile_inner_details',
  mobile_popup: 'mobile_popup',
}

export default function PlacementTypeGrid ({ locations, selectedId, onSelect }) {
  if (!locations?.length) return null

  return (
    <div className='grid grid-cols-2 gap-4'>
      {locations.map((loc) => {
        const isSelected = String(loc.id) === String(selectedId)
        const slug = loc.slug?.value || loc.slug || ''
        const thumbKey = SLUG_TO_THUMBNAIL[slug] || 'web_top_banner'
        const Thumb = PLACEMENT_THUMBNAILS[thumbKey]

        return (
          <button
            key={loc.id}
            type='button'
            onClick={() => onSelect(loc)}
            className={`relative rounded-xl border-2 p-3 pb-2 text-left transition-all cursor-pointer ${
              isSelected
                ? 'border-brand-500 bg-brand-50/30 shadow-sm'
                : 'border-neutral-200 bg-white hover:border-neutral-300 hover:shadow-sm'
            }`}
          >
            {isSelected && (
              <div className='absolute top-2 right-2 text-brand-500'>
                <CheckIcon />
              </div>
            )}
            <div className='w-full h-[90px] mb-2 rounded-lg overflow-hidden bg-neutral-50'>
              {Thumb && <Thumb active={isSelected} />}
            </div>
            <div className='text-[13px] font-semibold text-neutral-800'>{loc.name}</div>
            <div className={`text-[11px] ${isSelected ? 'text-brand-600' : 'text-neutral-400'}`}>
              {loc.width} &times; {loc.height} px
            </div>
          </button>
        )
      })}
    </div>
  )
}
