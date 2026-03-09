import Link from 'next/link'

export const metadata = {
  title: 'Registration Successful — B-Ticket Merchant',
}

export default function RegistrationSuccessPage () {
  return (
    <div className='min-h-screen bg-gradient-to-b from-white to-[#e1f7e8] flex flex-col items-center justify-center px-4 py-8 font-body'>
      <div className='w-full max-w-[480px]'>
        <div className='bg-white rounded-lg shadow-lg p-12 text-center'>

          {/* Check Circle */}
          <div className='w-20 h-20 rounded-full bg-action flex items-center justify-center mx-auto mb-7'>
            <svg width='40' height='40' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'>
              <polyline points='20 6 9 17 4 12' />
            </svg>
          </div>

          {/* Heading */}
          <h1 className='font-display text-2xl font-bold text-neutral-900 tracking-tight mb-4'>
            Welcome on board, partner!
          </h1>

          {/* Badge */}
          <div className='inline-flex items-center px-5 py-2 rounded-[20px] bg-action-light text-brand-600 text-[13px] font-semibold mb-5'>
            Pre-Sign up process successful!
          </div>

          {/* Message */}
          <p className='text-sm text-neutral-500 leading-[1.7] mb-8 max-w-[380px] mx-auto'>
            Kindly check your email to continue with the registration process and verify your account.
          </p>

          {/* Login Button */}
          <Link
            href='/login'
            className='flex items-center justify-center w-full h-12 rounded-md bg-action hover:bg-action-hover text-white text-sm font-semibold transition-colors duration-150 no-underline'
          >
            Go to Login
          </Link>
        </div>

        {/* Footer */}
        <div className='text-center mt-8 text-xs text-neutral-400'>
          Copyright 2024 | B-ticket
        </div>
      </div>
    </div>
  )
}
