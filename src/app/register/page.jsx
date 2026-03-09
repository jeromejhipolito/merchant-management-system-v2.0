'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function EyeIcon ({ open }) {
  return open ? (
    <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
      <path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z' />
      <circle cx='12' cy='12' r='3' />
    </svg>
  ) : (
    <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
      <path d='M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24' />
      <line x1='1' y1='1' x2='23' y2='23' />
    </svg>
  )
}

function PasswordField ({ label, placeholder, value, onChange }) {
  const [visible, setVisible] = useState(false)
  return (
    <div className='flex flex-col gap-1.5'>
      <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>
        {label}
      </label>
      <div className='relative'>
        <input
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className='w-full h-11 border border-neutral-200 rounded-md px-[14px] pr-11 font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]'
        />
        <button
          type='button'
          onClick={() => setVisible(v => !v)}
          className='absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-neutral-400 hover:text-neutral-600 transition-colors duration-150 bg-transparent border-0 cursor-pointer p-0'
        >
          <EyeIcon open={visible} />
        </button>
      </div>
    </div>
  )
}

export default function RegisterPage () {
  const router = useRouter()
  const [agreed, setAgreed] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    business_name: '',
    business_type: '',
    country: 'Philippines',
    city: '',
    postal_code: '',
    landmark: '',
    address: '',
    password: '',
    password_confirmation: ''
  })

  function updateField (field) {
    return (e) => {
      setForm(prev => ({ ...prev, [field]: e.target.value }))
      if (fieldErrors[field]) {
        setFieldErrors(prev => {
          const next = { ...prev }
          delete next[field]
          return next
        })
      }
    }
  }

  async function handleSubmit (e) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setFieldErrors({})

    try {
      await api.post(ENDPOINTS.registration.preRegister, form)
      router.push(`/otp?email=${encodeURIComponent(form.email)}`)
    } catch (err) {
      if (err.errors) {
        setFieldErrors(err.errors)
      }
      setError(err.message || 'Registration failed')
    } finally {
      setIsLoading(false)
    }
  }

  function fieldError (field) {
    const errs = fieldErrors[field]
    if (!errs) return null
    const msg = Array.isArray(errs) ? errs[0] : errs
    return <p className='text-xs text-red-500 mt-1'>{msg}</p>
  }

  return (
    <div className='min-h-screen bg-white font-body text-neutral-900 text-sm leading-relaxed antialiased'>

      {/* Header Strip */}
      <header className='h-20 bg-gradient-to-r from-brand-800 to-brand-950 flex items-center justify-between px-12'>
        <div className='flex items-center gap-[10px]'>
          <div className='w-8 h-8 rounded-md bg-gradient-to-br from-action to-brand-300 flex items-center justify-center flex-shrink-0'>
            <svg width='17' height='22' viewBox='0 0 17 22' fill='none'>
              <path d='M14.9936 11.224C14.796 10.976 14.5815 10.745 14.3558 10.5308C14.4969 10.3843 14.6323 10.2322 14.7621 10.0744C15.5298 9.11643 15.9192 7.92741 15.9192 6.54681C15.9192 5.39724 15.6144 4.3322 15.0049 3.39114C14.4009 2.45571 13.5204 1.70624 12.3859 1.17653C11.3079 0.669372 10.0323 0.410156 8.58738 0.410156H1.74659C0.905604 0.410156 0.222656 1.09201 0.222656 1.93164V19.8457C0.222656 20.6853 0.905604 21.3672 1.74659 21.3672H8.92603C10.3371 21.3672 11.607 21.108 12.6964 20.5895C13.8478 20.0486 14.7509 19.2822 15.3774 18.313C16.0095 17.3381 16.3312 16.228 16.3312 15.0277C16.3312 13.6133 15.8797 12.3341 14.9936 11.2183V11.224ZM11.2006 14.7177C11.2006 15.3827 10.9975 15.8729 10.5798 16.228C10.1395 16.6055 9.49046 16.7915 8.65511 16.7915H5.34196V12.5144H8.55352C9.38886 12.5144 10.0492 12.7229 10.529 13.1286C10.9805 13.5175 11.2006 14.0359 11.2006 14.7121V14.7177ZM5.3476 8.80086V4.98588H8.32775C9.12922 4.98588 9.75008 5.16057 10.1678 5.50994C10.5572 5.84242 10.7435 6.28196 10.7435 6.90182C10.7435 7.52169 10.5629 7.97249 10.1734 8.28806C9.75573 8.62617 9.13487 8.80086 8.32775 8.80086H5.3476Z' fill='white' />
            </svg>
          </div>
          <span className='font-display text-base font-semibold text-white'>B-Ticket Merchant</span>
        </div>
        <Link
          href='/login'
          className='flex items-center gap-1.5 text-[13px] text-white/70 hover:text-white font-medium transition-colors duration-150 no-underline'
        >
          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <polyline points='15 18 9 12 15 6' />
          </svg>
          Back to Login
        </Link>
      </header>

      {/* Main Content */}
      <main className='max-w-[800px] mx-auto px-6 pt-10 pb-16'>

        {/* Stepper */}
        <div className='flex items-center gap-3 mb-8'>
          <div className='w-7 h-7 rounded-full bg-action text-white text-xs font-bold flex items-center justify-center flex-shrink-0'>
            1
          </div>
          <div className='text-[13px] text-neutral-500'>
            Step 1 of 1 &mdash; <strong className='text-neutral-900 font-semibold'>Merchant Information</strong>
          </div>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className='bg-white border border-neutral-200 rounded-lg shadow-md p-8'>

          {/* Global Error */}
          {error && (
            <div className='mb-6 p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-700 flex items-center justify-between'>
              <span>{error}</span>
              <button type='button' onClick={() => setError(null)} className='text-red-400 hover:text-red-600 bg-transparent border-0 cursor-pointer text-lg leading-none'>&times;</button>
            </div>
          )}

          {/* Section: Basic Information */}
          <div className='pl-[14px] border-l-[3px] border-action font-display text-[15px] font-semibold text-neutral-900 mb-6'>
            Basic Information
          </div>

          <div className='grid grid-cols-2 gap-5 mb-5'>
            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>First Name</label>
              <input type='text' placeholder='Juan' value={form.first_name} onChange={updateField('first_name')} required className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
              {fieldError('first_name')}
            </div>
            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Last Name</label>
              <input type='text' placeholder='Dela Cruz' value={form.last_name} onChange={updateField('last_name')} required className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
              {fieldError('last_name')}
            </div>
            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Email</label>
              <input type='email' placeholder='juan@example.com' value={form.email} onChange={updateField('email')} required className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
              {fieldError('email')}
            </div>
            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Phone</label>
              <div className='flex'>
                <div className='flex items-center gap-1.5 h-11 px-3 border border-neutral-200 border-r-0 rounded-l-md bg-neutral-50 text-[13px] text-neutral-600 font-medium flex-shrink-0'>
                  <span className='text-base leading-none'>🇵🇭</span>
                  <span>+63</span>
                </div>
                <input type='tel' placeholder='912 345 6789' value={form.phone} onChange={updateField('phone')} className='flex-1 h-11 border border-neutral-200 rounded-r-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
              </div>
              {fieldError('phone')}
            </div>
          </div>

          {/* Divider */}
          <div className='h-px bg-neutral-200 my-8' />

          {/* Section: Merchant Shop Information */}
          <div className='pl-[14px] border-l-[3px] border-action font-display text-[15px] font-semibold text-neutral-900 mb-6'>
            Merchant Shop Information
          </div>

          <div className='grid grid-cols-2 gap-5 mb-5'>
            <div className='col-span-2 flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Business Name</label>
              <input type='text' placeholder='Your business name' value={form.business_name} onChange={updateField('business_name')} required className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
              {fieldError('business_name')}
            </div>

            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Business Type</label>
              <select value={form.business_type} onChange={updateField('business_type')} required className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 appearance-none bg-[url("data:image/svg+xml,%3Csvg width=%2712%22 height=%278%22 viewBox=%220 0 12 8%22 fill=%22none%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M1 1.5L6 6.5L11 1.5%22 stroke=%22%23A3A9A7%22 stroke-width=%221.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E")] bg-no-repeat bg-[right_14px_center] cursor-pointer focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]'>
                <option value=''>Select type</option>
                <option>Restaurant</option>
                <option>Retail</option>
                <option>Services</option>
                <option>Entertainment</option>
                <option>Travel &amp; Tourism</option>
                <option>Other</option>
              </select>
              {fieldError('business_type')}
            </div>

            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Representative Name</label>
              <input type='text' value={form.first_name && form.last_name ? `${form.first_name} ${form.last_name}` : ''} disabled className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-400 bg-neutral-50 outline-none cursor-not-allowed' />
            </div>

            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Country</label>
              <select value={form.country} onChange={updateField('country')} className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 appearance-none bg-[url("data:image/svg+xml,%3Csvg width=%2712%22 height=%278%22 viewBox=%220 0 12 8%22 fill=%22none%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M1 1.5L6 6.5L11 1.5%22 stroke=%22%23A3A9A7%22 stroke-width=%221.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E")] bg-no-repeat bg-[right_14px_center] cursor-pointer focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]'>
                <option>Philippines</option>
              </select>
            </div>

            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>City</label>
              <select value={form.city} onChange={updateField('city')} className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 appearance-none bg-[url("data:image/svg+xml,%3Csvg width=%2712%22 height=%278%22 viewBox=%220 0 12 8%22 fill=%22none%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M1 1.5L6 6.5L11 1.5%22 stroke=%22%23A3A9A7%22 stroke-width=%221.5%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E")] bg-no-repeat bg-[right_14px_center] cursor-pointer focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]'>
                <option value=''>Select city</option>
                <option>Manila</option>
                <option>Cebu City</option>
                <option>Davao City</option>
                <option>Quezon City</option>
                <option>Makati</option>
              </select>
              {fieldError('city')}
            </div>

            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Postal Code</label>
              <input type='text' placeholder='1000' value={form.postal_code} onChange={updateField('postal_code')} className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
              {fieldError('postal_code')}
            </div>

            <div className='flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Landmark</label>
              <input type='text' placeholder='Near SM Mall, etc.' value={form.landmark} onChange={updateField('landmark')} className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
            </div>

            <div className='col-span-2 flex flex-col gap-1.5'>
              <label className='text-xs font-semibold text-neutral-700 uppercase tracking-[0.3px]'>Address</label>
              <input type='text' placeholder='123 Main St, Brgy. Example' value={form.address} onChange={updateField('address')} className='h-11 border border-neutral-200 rounded-md px-[14px] font-body text-sm text-neutral-900 bg-white outline-none transition-all duration-150 placeholder:text-neutral-400 focus:border-action focus:shadow-[0_0_0_3px_rgba(79,169,104,0.15)]' />
              {fieldError('address')}
            </div>

            <div className='col-span-2'>
              <div className='w-full h-[300px] border-2 border-dashed border-neutral-200 rounded-md flex flex-col items-center justify-center gap-3 bg-neutral-50 text-neutral-400 mt-2'>
                <div className='w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center'>
                  <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#A3A9A7' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
                    <path d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z' />
                    <circle cx='12' cy='10' r='3' />
                  </svg>
                </div>
                <div className='text-[13px] font-medium'>Google Maps Location Picker</div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className='h-px bg-neutral-200 my-8' />

          {/* Password Fields */}
          <div className='grid grid-cols-2 gap-5 mb-5'>
            <PasswordField label='Password' placeholder='Create password' value={form.password} onChange={updateField('password')} />
            <PasswordField label='Confirm Password' placeholder='Re-enter password' value={form.password_confirmation} onChange={updateField('password_confirmation')} />
            <div className='col-span-2'>
              <p className='text-xs text-neutral-400'>
                Min 8 chars, uppercase, lowercase, digit, special char
              </p>
              {fieldError('password')}
            </div>
          </div>

          {/* Terms Agreement */}
          <div className='flex items-start gap-[10px] mt-8 mb-6'>
            <input
              type='checkbox'
              id='terms'
              checked={agreed}
              onChange={e => setAgreed(e.target.checked)}
              className='w-[18px] h-[18px] mt-[1px] accent-action cursor-pointer flex-shrink-0'
            />
            <label htmlFor='terms' className='text-[13px] text-neutral-600 cursor-pointer'>
              I agree to the{' '}
              <Link href='#' className='text-action hover:underline font-semibold'>
                Terms &amp; Conditions
              </Link>
            </label>
          </div>

          {/* Submit */}
          <button
            type='submit'
            disabled={!agreed || isLoading}
            className={[
              'flex items-center justify-center w-full h-12 rounded-md text-white text-sm font-semibold transition-colors duration-150 border-0',
              !agreed || isLoading ? 'bg-neutral-300 cursor-not-allowed' : 'bg-action hover:bg-action-hover cursor-pointer'
            ].join(' ')}
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>

        </form>
      </main>
    </div>
  )
}
