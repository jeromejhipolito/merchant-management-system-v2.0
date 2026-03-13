'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function UnauthorizedPage () {
  const router = useRouter()

  return (
    <div className='min-h-screen flex items-center justify-center bg-neutral-50'>
      <div className='text-center max-w-md px-6'>
        <div className='text-6xl font-bold text-neutral-200 mb-2'>403</div>
        <h2 className='text-lg font-semibold text-neutral-900 mb-2'>Access Denied</h2>
        <p className='text-sm text-neutral-500 mb-6'>You do not have permission to access this page. Contact your administrator if you believe this is an error.</p>
        <div className='flex items-center justify-center gap-3'>
          <button
            onClick={() => router.back()}
            className='px-4 py-2 bg-neutral-100 text-neutral-700 text-sm font-medium rounded-lg hover:bg-neutral-200 transition-colors cursor-pointer'
          >
            Go back
          </button>
          <Link
            href='/dashboard'
            className='px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors no-underline'
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
