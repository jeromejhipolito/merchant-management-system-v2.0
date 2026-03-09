import Link from 'next/link'

export default function NotFound () {
  return (
    <div className='min-h-screen flex items-center justify-center bg-neutral-50'>
      <div className='text-center max-w-md px-6'>
        <div className='text-6xl font-bold text-neutral-200 mb-2'>404</div>
        <h2 className='text-lg font-semibold text-neutral-900 mb-2'>Page not found</h2>
        <p className='text-sm text-neutral-500 mb-6'>The page you are looking for does not exist or has been moved.</p>
        <Link
          href='/'
          className='px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors no-underline'
        >
          Go home
        </Link>
      </div>
    </div>
  )
}
