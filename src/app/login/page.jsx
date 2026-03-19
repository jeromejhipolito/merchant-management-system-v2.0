'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import useAuthStore from '@/stores/authStore'
import BTicketLogo from '@/components/ui/BTicketLogo'

function LoginContent () {
  const searchParams = useSearchParams()
  const { initiateOAuthLogin, isLoading, error, clearError } = useAuthStore()
  const authError = searchParams.get('error')

  async function handleSignIn () {
    const from = searchParams.get('from')
    if (from) {
      sessionStorage.setItem('mms_redirect_after_login', from)
    }
    await initiateOAuthLogin()
  }

  return (
    <div className='min-h-screen bg-gradient-to-b from-white to-[#e1f7e8] flex flex-col items-center justify-center px-4 py-8 font-body'>
      <div className='w-full max-w-[440px]'>
        <div className='bg-white rounded-lg shadow-lg p-12'>

          <div className='mb-8'>
            <BTicketLogo variant='light' width={150} />
          </div>

          <h1 className='font-display text-[28px] font-semibold text-neutral-900 tracking-tight mb-2'>
            Hello, Let&apos;s get started.
          </h1>
          <p className='text-sm text-neutral-500 mb-8'>
            Sign in to manage your merchant platform
          </p>

          {(error || authError) && (
            <div className='mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between'>
              <span>{error || (authError === 'auth_failed' ? 'Authentication failed. Please try again.' : authError === 'unauthorized_role' ? 'Access denied. This portal is for administrators only.' : authError)}</span>
              {error && (
                <button onClick={clearError} aria-label='Dismiss error' className='text-red-400 hover:text-red-600 bg-transparent border-0 cursor-pointer text-lg leading-none'>&times;</button>
              )}
            </div>
          )}

          <button
            onClick={handleSignIn}
            disabled={isLoading}
            className={[
              'flex items-center justify-center gap-2 w-full h-12 rounded-md text-white text-sm font-semibold transition-colors duration-150 border-0',
              isLoading ? 'bg-action/70 cursor-not-allowed' : 'bg-action hover:bg-action-hover cursor-pointer'
            ].join(' ')}
          >
            {isLoading ? (
              <>
                <svg className='animate-spin h-4 w-4' viewBox='0 0 24 24' fill='none'>
                  <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4' />
                  <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z' />
                </svg>
                Redirecting...
              </>
            ) : 'Sign In with B-Ticket'}
          </button>

          <div className='flex items-center gap-4 my-6'>
            <span className='flex-1 h-px bg-neutral-200' />
            <span className='text-xs text-neutral-400 font-medium lowercase'>or</span>
            <span className='flex-1 h-px bg-neutral-200' />
          </div>

          <button
            disabled
            title='Coming soon'
            className='flex items-center justify-center gap-[10px] w-full h-12 rounded-md bg-white border border-neutral-200 text-neutral-400 text-sm font-semibold cursor-not-allowed opacity-50'
          >
            <svg className='w-[18px] h-[18px] flex-shrink-0' viewBox='0 0 24 24'>
              <path d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z' fill='#4285F4' />
              <path d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z' fill='#34A853' />
              <path d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z' fill='#FBBC05' />
              <path d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z' fill='#EA4335' />
            </svg>
            Sign in with Google (Coming soon)
          </button>

          <p className='text-center mt-7 text-[13px] text-neutral-500'>
            Don&apos;t have an account?{' '}
            <Link href='/register' className='text-action hover:text-action-hover font-semibold hover:underline transition-colors duration-150'>
              Register
            </Link>
          </p>
        </div>

        <div className='text-center mt-8 text-xs text-neutral-400'>
          <Link href='#' className='text-neutral-400 hover:text-neutral-600 hover:underline transition-colors duration-150'>
            Terms of Service
          </Link>
          <span className='mx-2'>|</span>
          <Link href='#' className='text-neutral-400 hover:text-neutral-600 hover:underline transition-colors duration-150'>
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage () {
  return (
    <Suspense fallback={
      <div className='min-h-screen bg-gradient-to-b from-white to-[#e1f7e8] flex items-center justify-center'>
        <div className='w-8 h-8 border-3 border-action border-t-transparent rounded-full animate-spin' />
      </div>
    }>
      <LoginContent />
    </Suspense>
  )
}
