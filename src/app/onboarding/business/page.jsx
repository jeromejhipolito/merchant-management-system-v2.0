'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import MultiStepStepper from '@/components/ui/MultiStepStepper'
import MapPicker from '@/components/ui/MapPicker'
import BusinessHoursBuilder from '@/components/ui/BusinessHoursBuilder'
import PaymentMethodToggles from '@/components/ui/PaymentMethodToggles'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import useOnboarding from '@/hooks/useOnboarding'

const STEPS = [
  { key: 'legal', label: 'Legal Docs' },
  { key: 'billing', label: 'Billing' },
  { key: 'business', label: 'Business' },
  { key: 'contract', label: 'Contract' },
]

export default function OnboardingBusinessPage () {
  const router = useRouter()
  const { formData, isSubmitting, submitError, submitStep } = useOnboarding()
  const [location, setLocation] = useState(formData.business?.location || null)
  const [businessHours, setBusinessHours] = useState(formData.business?.business_hours || {})
  const [paymentMethods, setPaymentMethods] = useState(formData.business?.payment_methods || [])

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: formData.business || {}
  })

  async function onSubmit (data) {
    await submitStep({
      ...data,
      location,
      business_hours: businessHours,
      payment_methods: paymentMethods,
    })
    if (!submitError) router.push('/onboarding/contract')
  }

  return (
    <div className='min-h-screen bg-neutral-50'>
      <div className='max-w-2xl mx-auto px-6 py-10'>
        <div className='mb-8'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Merchant Onboarding</h1>
          <p className='text-[14px] text-neutral-500'>Complete each step to activate your merchant account</p>
        </div>

        <MultiStepStepper steps={STEPS} currentStep={2} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className='bg-white rounded-2xl border border-neutral-200 p-6 mt-6 space-y-6'>
            <div>
              <h2 className='text-[18px] font-bold text-neutral-900 mb-1'>Business Details</h2>
              <p className='text-[13px] text-neutral-500'>Tell us about your business location, hours, and accepted payment methods.</p>
            </div>

            <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
              <FormField label='Business Name' error={errors.business_name?.message} required>
                <Input
                  placeholder='Your store or brand name'
                  {...register('business_name', { required: 'Business name is required' })}
                />
              </FormField>
              <FormField label='Business Phone' error={errors.business_phone?.message}>
                <Input
                  placeholder='+63 9xx xxx xxxx'
                  {...register('business_phone')}
                />
              </FormField>
            </div>

            <FormField label='Description' error={errors.description?.message}>
              <textarea
                placeholder='Brief description of your business...'
                rows={3}
                className='w-full px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
                {...register('description')}
              />
            </FormField>

            <FormField label='Business Location'>
              <MapPicker
                onLocationSelect={setLocation}
                initialPosition={location}
                mode='edit'
              />
            </FormField>

            <FormField label='Business Hours'>
              <BusinessHoursBuilder
                value={businessHours}
                onChange={setBusinessHours}
                mode='edit'
              />
            </FormField>

            <FormField label='Accepted Payment Methods'>
              <PaymentMethodToggles
                value={paymentMethods}
                onChange={setPaymentMethods}
                mode='edit'
              />
            </FormField>

            {submitError && (
              <div className='p-3 bg-error-light text-error text-[13px] rounded-lg'>{submitError}</div>
            )}

            <div className='flex items-center justify-between pt-4 border-t border-neutral-100'>
              <Button variant='outline' type='button' onClick={() => router.push('/onboarding/billing')}>
                Back
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Next Step'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
