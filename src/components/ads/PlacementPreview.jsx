const PREVIEW_LAYOUTS = {
  web_top_banner: ({ width, height }) => (
    <>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Header</div>
      <div className='w-full h-10 border-2 border-dashed border-brand-400 bg-brand-50/50 rounded-sm flex items-center justify-center'>
        <span className='text-[9px] text-brand-600 font-medium'>Your Ad &mdash; Top Banner ({width} &times; {height} px)</span>
      </div>
      <div className='flex gap-1.5 flex-1'>
        <div className='w-[60px] flex flex-col gap-1'>
          <div className='flex-1 bg-neutral-100 rounded-sm flex items-center justify-center text-[7px] text-neutral-400'>Search Filter</div>
        </div>
        <div className='flex-1 flex flex-col gap-1'>
          <div className='flex-1 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Page Content</div>
        </div>
      </div>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Footer</div>
    </>
  ),
  web_main_hero: ({ width, height }) => (
    <>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Header</div>
      <div className='w-full h-20 border-2 border-dashed border-brand-400 bg-brand-50/50 rounded-sm flex items-center justify-center'>
        <span className='text-[9px] text-brand-600 font-medium'>Your Ad &mdash; Main Banner ({width} &times; {height} px)</span>
      </div>
      <div className='flex-1 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Page Content</div>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Footer</div>
    </>
  ),
  web_side_banner: ({ width, height }) => (
    <>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Header</div>
      <div className='flex gap-1.5 flex-1'>
        <div className='w-[60px] flex flex-col gap-1'>
          <div className='flex-1 bg-neutral-100 rounded-sm flex items-center justify-center text-[7px] text-neutral-400'>Search Filter</div>
          <div className='h-24 border-2 border-dashed border-brand-400 bg-brand-50/50 rounded-sm flex items-center justify-center'>
            <span className='text-[7px] text-brand-600 font-medium text-center leading-tight px-0.5'>Your Ad &mdash; Side Banner ({width} &times; {height} px)</span>
          </div>
        </div>
        <div className='flex-1 flex flex-col gap-1'>
          <div className='flex-1 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Page Content</div>
        </div>
      </div>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Footer</div>
    </>
  ),
  web_popup: ({ width, height }) => (
    <>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Header</div>
      <div className='flex-1 bg-neutral-100 rounded-sm relative flex items-center justify-center text-[8px] text-neutral-400'>
        <span className='absolute text-neutral-300'>Page Content</span>
        <div className='relative z-10 w-3/4 h-3/4 border-2 border-dashed border-brand-400 bg-brand-50/80 rounded-md flex items-center justify-center shadow-lg'>
          <span className='text-[9px] text-brand-600 font-medium'>Your Ad &mdash; Pop-up ({width} &times; {height} px)</span>
        </div>
      </div>
      <div className='w-full h-5 bg-neutral-100 rounded-sm flex items-center justify-center text-[8px] text-neutral-400'>Footer</div>
    </>
  ),
  mobile_main: ({ width, height }) => (
    <div className='mx-auto w-[120px] border border-neutral-300 rounded-lg overflow-hidden bg-white flex flex-col h-full'>
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Header</div>
      <div className='h-10 mx-1 mt-1 border-2 border-dashed border-brand-400 bg-brand-50/50 rounded-sm flex items-center justify-center'>
        <span className='text-[6px] text-brand-600 font-medium text-center leading-tight'>Your Ad ({width} &times; {height})</span>
      </div>
      <div className='flex-1 mx-1 my-1 bg-neutral-100 rounded-sm flex items-center justify-center text-[6px] text-neutral-400'>Content</div>
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Nav</div>
    </div>
  ),
  mobile_top: ({ width, height }) => (
    <div className='mx-auto w-[120px] border border-neutral-300 rounded-lg overflow-hidden bg-white flex flex-col h-full'>
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Header</div>
      <div className='flex-1 mx-1 mt-1 bg-blue-50 rounded-sm relative flex items-center justify-center'>
        <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#93c5fd' strokeWidth='1.5' className='opacity-60'>
          <path d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z' />
          <circle cx='12' cy='10' r='3' />
        </svg>
        <span className='absolute bottom-0.5 text-[5px] text-blue-300'>Map</span>
      </div>
      <div className='h-8 mx-1 my-0.5 border-2 border-dashed border-brand-400 bg-brand-50/50 rounded-sm flex items-center justify-center'>
        <span className='text-[5px] text-brand-600 font-medium text-center leading-tight'>Your Ad ({width} &times; {height})</span>
      </div>
      <div className='mx-1 mb-1 flex flex-col gap-0.5'>
        <div className='h-3 bg-neutral-100 rounded-sm flex items-center justify-center text-[4px] text-neutral-400'>Places near you</div>
        <div className='h-3 bg-neutral-100 rounded-sm' />
        <div className='h-3 bg-neutral-100 rounded-sm' />
      </div>
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Nav</div>
    </div>
  ),
  mobile_inner_details: ({ width, height }) => (
    <div className='mx-auto w-[120px] border border-neutral-300 rounded-lg overflow-hidden bg-white flex flex-col h-full'>
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Details</div>
      <div className='flex-1 mx-1 mt-1 mb-1 flex flex-col gap-0.5'>
        <div className='h-3 bg-neutral-100 rounded-sm flex items-center justify-center text-[4px] text-neutral-400'>Order Summary</div>
        <div className='h-2 bg-neutral-100 rounded-sm' />
        <div className='h-2 bg-neutral-100 rounded-sm' />
        <div className='h-[1px] bg-neutral-200 mx-1' />
        <div className='h-2 bg-neutral-100 rounded-sm' />
        <div className='h-2 bg-neutral-100 rounded-sm' />
        <div className='h-8 border-2 border-dashed border-brand-400 bg-brand-50/50 rounded-sm flex items-center justify-center'>
          <span className='text-[5px] text-brand-600 font-medium text-center leading-tight'>Your Ad ({width} &times; {height})</span>
        </div>
        <div className='h-2 bg-neutral-100 rounded-sm' />
      </div>
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Nav</div>
    </div>
  ),
  mobile_popup: ({ width, height }) => (
    <div className='mx-auto w-[120px] border border-neutral-300 rounded-lg overflow-hidden bg-white flex flex-col h-full relative'>
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Header</div>
      <div className='flex-1 bg-neutral-100 mx-1 my-1 rounded-sm' />
      <div className='h-4 bg-neutral-100 flex items-center justify-center text-[6px] text-neutral-400'>Nav</div>
      <div className='absolute inset-0 flex items-center justify-center bg-black/10 rounded-lg'>
        <div className='w-[90px] h-[60px] border-2 border-dashed border-brand-400 bg-brand-50/90 rounded-md flex items-center justify-center shadow-lg'>
          <span className='text-[6px] text-brand-600 font-medium text-center leading-tight'>Your Ad ({width} &times; {height})</span>
        </div>
      </div>
    </div>
  ),
}

const SLUG_TO_LAYOUT = {
  web_top_banner: 'web_top_banner',
  web_main_hero: 'web_main_hero',
  web_side_banner: 'web_side_banner',
  web_popup: 'web_popup',
  mobile_main: 'mobile_main',
  mobile_top: 'mobile_top',
  mobile_inner_details: 'mobile_inner_details',
  mobile_popup: 'mobile_popup',
}

export default function PlacementPreview ({ selectedLocation }) {
  const slug = selectedLocation?.slug?.value || selectedLocation?.slug || ''
  const layoutKey = SLUG_TO_LAYOUT[slug] || null
  const Layout = layoutKey ? PREVIEW_LAYOUTS[layoutKey] : null
  const w = selectedLocation?.width
  const h = selectedLocation?.height

  return (
    <div className='bg-white border border-neutral-200 rounded-lg shadow-sm sticky top-6'>
      <div className='flex items-center justify-between px-4 pt-4 pb-3'>
        <h3 className='text-[14px] font-semibold text-neutral-800'>Placement Preview</h3>
        {w && h && (
          <span className='text-[11px] text-neutral-400 font-medium'>{w} &times; {h} px</span>
        )}
      </div>
      <div className='px-4 pb-4'>
        <div className='w-full h-[260px] bg-neutral-50 border border-neutral-200 rounded-lg p-2 flex flex-col gap-1'>
          {Layout ? (
            <Layout width={w} height={h} />
          ) : (
            <div className='flex-1 flex items-center justify-center text-[12px] text-neutral-400 text-center px-4'>
              Select a placement type to preview
            </div>
          )}
        </div>
        {selectedLocation && (
          <p className='text-[11px] text-neutral-400 text-center mt-2'>Upload creative in Step 2 to see full preview</p>
        )}
      </div>
    </div>
  )
}
