'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import MultiStepStepper from '@/components/ui/MultiStepStepper'
import GeographicCascade from '@/components/ui/GeographicCascade'
import FormCard from '@/components/ui/FormCard'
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

export default function OnboardingBillingPage () {
  const router = useRouter()
  const { formData, isSubmitting, submitError, submitStep } = useOnboarding()
  const [address, setAddress] = useState(formData.billing?.address || {})

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: formData.billing || {}
  })

  async function onSubmit (data) {
    await submitStep({ ...data, address })
    if (!submitError) router.push('/onboarding/business')
  }

  return (
    <div className='min-h-screen bg-neutral-50'>
      <div className='max-w-2xl mx-auto px-6 py-10'>
        <div className='mb-8'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Merchant Onboarding</h1>
          <p className='text-[14px] text-neutral-500'>Complete each step to activate your merchant account</p>
        </div>

        <MultiStepStepper steps={STEPS} currentStep={1} />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className='bg-white rounded-2xl border border-neutral-200 p-6 mt-6 space-y-5'>
            <div className='mb-2'>
              <h2 className='text-[18px] font-bold text-neutral-900 mb-1'>Billing Information</h2>
              <p className='text-[13px] text-neutral-500'>Provide accurate billing details for invoicing and subscription management.</p>
            </div>

            <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
              <FormField label='Billing Name' error={errors.billing_name?.message} required>
                <Input
                  placeholder='Business or individual name'
                  {...register('billing_name', { required: 'Billing name is required' })}
                />
              </FormField>
              <FormField label='Tax Identification Number (TIN)' error={errors.tin?.message}>
                <Input
                  placeholder='000-000-000-000'
                  {...register('tin')}
                />
              </FormField>
            </div>

            <FormField label='Billing Email' error={errors.billing_email?.message} required>
              <Input
                type='email'
                placeholder='billing@company.com'
                {...register('billing_email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email format' }
                })}
              />
            </FormField>

            <FormField label='Billing Phone' error={errors.billing_phone?.message}>
              <Input
                placeholder='+63 9xx xxx xxxx'
                {...register('billing_phone')}
              />
            </FormField>

            <FormField label='Street Address' error={errors.street_address?.message} required>
              <Input
                placeholder='Unit / Floor, Building, Street'
                {...register('street_address', { required: 'Street address is required' })}
              />
            </FormField>

            <FormField label='Location'>
              <GeographicCascade value={address} onChange={setAddress} />
            </FormField>

            <FormField label='Postal Code' error={errors.postal_code?.message}>
              <Input
                placeholder='0000'
                {...register('postal_code')}
                className='max-w-[120px]'
              />
            </FormField>

            {submitError && (
              <div className='p-3 bg-error-light text-error text-[13px] rounded-lg'>{submitError}</div>
            )}

            <div className='flex items-center justify-between pt-4 border-t border-neutral-100'>
              <Button variant='outline' type='button' onClick={() => router.push('/onboarding/legal')}>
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
