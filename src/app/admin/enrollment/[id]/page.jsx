'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import MultiStepStepper from '@/components/ui/MultiStepStepper'
import MapPicker from '@/components/ui/MapPicker'
import BusinessHoursBuilder from '@/components/ui/BusinessHoursBuilder'
import PaymentMethodToggles from '@/components/ui/PaymentMethodToggles'
import PhotoGallery from '@/components/ui/PhotoGallery'
import DocumentUploadCard from '@/components/ui/DocumentUploadCard'
import GeographicCascade from '@/components/ui/GeographicCascade'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useAdminEnrollment from '@/hooks/useAdminEnrollment'

function StepContent ({ step, formData, updateStep, register, errors }) {
  const [address, setAddress] = useState(formData.address || {})
  const [location, setLocation] = useState(null)
  const [hours, setHours] = useState(formData.business_hours || {})
  const [payments, setPayments] = useState(formData.payment_methods || [])
  const [photos, setPhotos] = useState(formData.gallery || {})
  const [docs, setDocs] = useState(formData.legal_docs || {})

  switch (step.key) {
    case 'basic_info':
      return (
        <div className='space-y-4'>
          <FormField label='Business Name' error={errors.business_name?.message} required>
            <Input placeholder='Enter business name' {...register('business_name', { required: 'Required' })} />
          </FormField>
          <FormField label='Registration Number' error={errors.reg_number?.message}>
            <Input placeholder='DTI/SEC registration number' {...register('reg_number')} />
          </FormField>
          <div className='grid grid-cols-2 gap-4'>
            <FormField label='Line of Business'>
              <Input placeholder='Category' {...register('lob')} />
            </FormField>
            <FormField label='Membership Plan'>
              <Input placeholder='Plan name' {...register('membership')} />
            </FormField>
          </div>
        </div>
      )
    case 'contact':
      return (
        <div className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <FormField label='Contact Person First Name' required>
              <Input placeholder='First name' {...register('first_name', { required: 'Required' })} />
            </FormField>
            <FormField label='Last Name' required>
              <Input placeholder='Last name' {...register('last_name', { required: 'Required' })} />
            </FormField>
          </div>
          <FormField label='Email Address' required>
            <Input type='email' placeholder='contact@business.com' {...register('email', { required: 'Required' })} />
          </FormField>
          <FormField label='Phone Number'>
            <Input placeholder='+63 9xx xxx xxxx' {...register('phone')} />
          </FormField>
        </div>
      )
    case 'address':
      return (
        <div className='space-y-4'>
          <FormField label='Street Address' required>
            <Input placeholder='Unit, Building, Street' {...register('street_address', { required: 'Required' })} />
          </FormField>
          <FormField label='Location'>
            <GeographicCascade value={address} onChange={(v) => { setAddress(v); updateStep('address', { location: v }) }} />
          </FormField>
          <FormField label='Postal Code'>
            <Input placeholder='0000' {...register('postal_code')} className='max-w-[120px]' />
          </FormField>
        </div>
      )
    case 'business_details':
      return (
        <div className='space-y-4'>
          <FormField label='Description'>
            <textarea
              placeholder='Brief business description...'
              rows={3}
              className='w-full px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
              {...register('description')}
            />
          </FormField>
          <FormField label='Pin Location on Map'>
            <MapPicker onLocationSelect={(loc) => { setLocation(loc); updateStep('business_details', { map_location: loc }) }} mode='edit' />
          </FormField>
        </div>
      )
    case 'business_hours':
      return (
        <FormField label='Set Business Hours'>
          <BusinessHoursBuilder
            value={hours}
            onChange={(v) => { setHours(v); updateStep('business_hours', v) }}
            mode='edit'
          />
        </FormField>
      )
    case 'payment_methods':
      return (
        <FormField label='Accepted Payment Methods'>
          <PaymentMethodToggles
            value={payments}
            onChange={(v) => { setPayments(v); updateStep('payment_methods', v) }}
            mode='edit'
          />
        </FormField>
      )
    case 'gallery':
      return (
        <FormField label='Business Photos'>
          <PhotoGallery
            photos={photos}
            onUpload={(cat, file) => {
              const updated = { ...photos, [cat]: [...(photos[cat] || []), file] }
              setPhotos(updated)
              updateStep('gallery', updated)
            }}
            onDelete={(cat, idx) => {
              const updated = { ...photos, [cat]: photos[cat].filter((_, i) => i !== idx) }
              setPhotos(updated)
              updateStep('gallery', updated)
            }}
            mode='edit'
          />
        </FormField>
      )
    case 'legal_docs':
      return (
        <div className='space-y-4'>
          {['business_permit', 'dti_sec', 'bir', 'valid_id'].map((key) => (
            <DocumentUploadCard
              key={key}
              label={key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
              file={docs[key]}
              onUpload={(file) => { const d = { ...docs, [key]: file }; setDocs(d); updateStep('legal_docs', d) }}
              onDelete={() => { const d = { ...docs }; delete d[key]; setDocs(d); updateStep('legal_docs', d) }}
              status={docs[key] ? 'uploaded' : 'pending'}
            />
          ))}
        </div>
      )
    case 'review':
      return (
        <div className='space-y-4'>
          <div className='bg-success-light border border-success/20 rounded-xl p-4'>
            <div className='flex items-center gap-2 text-success font-semibold text-[14px] mb-2'>
              <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                <polyline points='20 6 9 17 4 12' />
              </svg>
              Ready to Submit
            </div>
            <p className='text-[13px] text-success/80'>All required information has been collected. Review the details before submitting.</p>
          </div>
          <div className='bg-neutral-50 rounded-xl border border-neutral-200 p-4'>
            <div className='text-[12px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Summary</div>
            <div className='space-y-2 text-[13px] text-neutral-700'>
              <div className='flex justify-between'>
                <span className='text-neutral-500'>Business Name</span>
                <span className='font-semibold'>{formData.basic_info?.business_name || '—'}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-neutral-500'>Contact</span>
                <span className='font-semibold'>{formData.contact?.email || '—'}</span>
              </div>
            </div>
          </div>
        </div>
      )
    default:
      return null
  }
}

export default function AdminEnrollmentPage () {
  const { id } = useParams()
  const router = useRouter()
  const {
    steps,
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,
    formData,
    updateStep,
    submitEnrollment,
    isSubmitting,
    error
  } = useAdminEnrollment(id)

  const { register, handleSubmit, formState: { errors } } = useForm()

  async function handleNext (data) {
    const stepKey = steps[currentStep]?.key
    updateStep(stepKey, data)
    if (currentStep === steps.length - 1) {
      const success = await submitEnrollment()
      if (success) router.push('/merchants')
    } else {
      nextStep()
    }
  }

  return (
    <div className='p-6'>
      <PageHeader
        title='Merchant Enrollment'
        subtitle='Complete all steps to enroll a new merchant'
        backHref='/merchants'
      />

      <div className='max-w-2xl mx-auto mt-6'>
        <div className='overflow-x-auto pb-2 mb-6'>
          <MultiStepStepper steps={steps} currentStep={currentStep} onStepClick={setCurrentStep} />
        </div>

        <form onSubmit={handleSubmit(handleNext)}>
          <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
            <div className='mb-5'>
              <h2 className='text-[16px] font-bold text-neutral-900'>{steps[currentStep]?.label}</h2>
              <div className='text-[12px] text-neutral-400'>Step {currentStep + 1} of {steps.length}</div>
            </div>

            <StepContent
              step={steps[currentStep]}
              formData={formData}
              updateStep={updateStep}
              register={register}
              errors={errors}
            />

            {error && (
              <div className='mt-4 bg-error-light border border-error/20 rounded-lg px-3 py-2 text-[12px] text-error'>
                {error}
              </div>
            )}

            <div className='flex items-center justify-between mt-6 pt-5 border-t border-neutral-100'>
              <Button
                variant='outline'
                type='button'
                onClick={prevStep}
                disabled={currentStep === 0}
              >
                Back
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {currentStep === steps.length - 1
                  ? (isSubmitting ? 'Submitting...' : 'Submit Enrollment')
                  : 'Next Step'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
