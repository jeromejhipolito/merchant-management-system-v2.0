'use client'

export default function Error ({ error, reset }) {
  return (
    <div className='min-h-screen flex items-center justify-center bg-neutral-50'>
      <div className='text-center max-w-md px-6'>
        <div className='w-12 h-12 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center'>
          <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#dc2626' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <circle cx='12' cy='12' r='10' />
            <line x1='12' y1='8' x2='12' y2='12' />
            <line x1='12' y1='16' x2='12.01' y2='16' />
          </svg>
        </div>
        <h2 className='text-lg font-semibold text-neutral-900 mb-2'>Something went wrong</h2>
        <p className='text-sm text-neutral-500 mb-6'>{error?.message || 'An unexpected error occurred.'}</p>
        <button
          onClick={() => reset()}
          className='px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors cursor-pointer border-none'
        >
          Try again
        </button>
      </div>
    </div>
  )
}
