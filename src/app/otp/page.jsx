'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function OtpPage () {
  return (
    <Suspense>
      <OtpVerificationPage />
    </Suspense>
  )
}

function OtpVerificationPage () {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || ''
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [hasError, setHasError] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [timeLeft, setTimeLeft] = useState(59)
  const [canResend, setCanResend] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const inputRefs = useRef([])

  useEffect(() => {
    if (timeLeft <= 0) {
      setCanResend(true)
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(timer)
  }, [timeLeft])

  useEffect(() => {
    if (email) {
      api.post(ENDPOINTS.registration.sendOtp, { email }).catch(() => {})
    }
  }, [email])

  const isComplete = otp.every(d => d !== '')

  function handleChange (index, value) {
    if (!/^\d?$/.test(value)) return
    const next = [...otp]
    next[index] = value
    setOtp(next)
    setHasError(false)
    setErrorMessage('')
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown (index, e) {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  function handlePaste (e) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    const next = [...otp]
    pasted.split('').forEach((char, i) => { next[i] = char })
    setOtp(next)
    inputRefs.current[Math.min(pasted.length, 5)]?.focus()
  }

  async function handleResend () {
    setIsResending(true)
    setOtp(['', '', '', '', '', ''])
    setHasError(false)
    setErrorMessage('')
    try {
      await api.post(ENDPOINTS.registration.resetOtp, { email })
    } catch {
      setErrorMessage('Failed to resend OTP')
      setHasError(true)
    } finally {
      setTimeLeft(59)
      setCanResend(false)
      setIsResending(false)
      inputRefs.current[0]?.focus()
    }
  }

  async function handleVerify () {
    if (!isComplete) return
    setIsVerifying(true)
    setHasError(false)
    setErrorMessage('')

    try {
      const code = otp.join('')
      await api.post(ENDPOINTS.registration.verifyOtp, { email, otp: code })
      router.push('/login?verified=1')
    } catch (err) {
      setHasError(true)
      setErrorMessage(err.message || 'Invalid OTP code')
    } finally {
      setIsVerifying(false)
    }
  }

  function maskEmail (addr) {
    if (!addr) return ''
    const [user, domain] = addr.split('@')
    if (!user || !domain) return addr
    if (user.length <= 2) return `${user[0]}***@${domain}`
    return `${user[0]}***${user[user.length - 1]}@${domain}`
  }

  const timerDisplay = `00:${String(timeLeft).padStart(2, '0')}`

  return (
    <div className='min-h-screen font-body text-neutral-900 text-sm leading-relaxed antialiased bg-gradient-to-b from-[#26826E] via-[#47A968] to-white flex items-center justify-center px-5 py-10'>
      <div className='bg-white max-w-[500px] w-full rounded-lg shadow-lg p-10 relative'>

        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className='absolute top-5 left-5 w-9 h-9 rounded-md border border-neutral-200 bg-white flex items-center justify-center cursor-pointer text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700 hover:border-neutral-300 transition-colors duration-150'
          aria-label='Go back'
        >
          <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <polyline points='15 18 9 12 15 6' />
          </svg>
        </button>

        {/* Illustration */}
        <div className='w-[120px] h-[120px] rounded-full border-2 border-dashed border-neutral-300 flex items-center justify-center mx-auto mt-4 mb-6 bg-neutral-50'>
          <svg width='48' height='48' viewBox='0 0 24 24' fill='none' stroke='#195C4E' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round'>
            <rect x='3' y='11' width='18' height='11' rx='2' ry='2' />
            <path d='M7 11V7a5 5 0 0110 0v4' />
            <circle cx='12' cy='16' r='1' />
            <line x1='12' y1='16' x2='12' y2='19' />
          </svg>
        </div>

        {/* Title */}
        <h1 className='font-display text-2xl font-bold text-neutral-900 text-center mb-2'>
          Verify Your Email
        </h1>
        <p className='text-sm text-neutral-500 text-center mb-1'>
          We&apos;ve sent a 6-digit code to your email
        </p>
        <div className='text-center mb-8'>
          <span className='font-mono text-[13px] text-neutral-700 bg-neutral-50 inline-block px-3 py-1 rounded-sm'>
            {maskEmail(email)}
          </span>
        </div>

        {/* OTP Inputs */}
        <div className='flex gap-3 justify-center mb-3'>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={el => { inputRefs.current[i] = el }}
              type='text'
              inputMode='numeric'
              maxLength={1}
              value={digit}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              onPaste={handlePaste}
              placeholder='—'
              className={[
                'w-12 h-14 border-[1.5px] rounded-md text-center font-display text-2xl font-bold text-neutral-900 bg-white outline-none transition-all duration-150',
                'placeholder:text-neutral-300',
                hasError
                  ? 'border-error focus:border-error focus:shadow-[0_0_0_3px_rgba(239,68,68,0.15)]'
                  : digit
                    ? 'border-neutral-300 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]'
                    : 'border-neutral-200 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]',
              ].join(' ')}
            />
          ))}
        </div>

        {/* Error Message */}
        <p className={`text-xs text-error text-center mb-5 min-h-[18px] ${hasError ? 'visible' : 'invisible'}`}>
          {errorMessage || 'Invalid OTP code'}
        </p>

        {/* Verify Button */}
        <button
          onClick={handleVerify}
          disabled={!isComplete || isVerifying}
          className={[
            'w-full h-12 rounded-md font-body text-[15px] font-semibold transition-all duration-150 border-0',
            isComplete && !isVerifying
              ? 'bg-action hover:bg-action-hover text-white cursor-pointer'
              : 'bg-neutral-200 text-neutral-400 cursor-not-allowed opacity-70',
          ].join(' ')}
        >
          {isVerifying ? 'Verifying...' : 'Verify'}
        </button>

        {/* Timer / Resend */}
        <div className='text-center mt-6'>
          {canResend ? (
            <button
              onClick={handleResend}
              disabled={isResending}
              className='text-[13px] text-action font-semibold cursor-pointer hover:text-action-hover hover:underline transition-colors duration-150 bg-transparent border-0'
            >
              {isResending ? 'Sending...' : 'Resend Code'}
            </button>
          ) : (
            <p className='text-[13px] text-neutral-400'>
              Resend code in{' '}
              <span className='font-mono font-medium'>{timerDisplay}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
