'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import MultiStepStepper from '@/components/ui/MultiStepStepper'
import PhotoGallery from '@/components/ui/PhotoGallery'
import DocumentUploadCard from '@/components/ui/DocumentUploadCard'
import BusinessHoursBuilder from '@/components/ui/BusinessHoursBuilder'
import PaymentMethodToggles from '@/components/ui/PaymentMethodToggles'
import MapPicker from '@/components/ui/MapPicker'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useAdminStoreEdit from '@/hooks/useAdminStoreEdit'

function BusinessStep ({ store, register, errors }) {
  const [hours, setHours] = useState(store?.business_hours || {})
  const [payments, setPayments] = useState(store?.payment_methods || [])

  return (
    <div className='space-y-5'>
      <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
        <FormField label='Store Name' error={errors.name?.message} required>
          <Input
            defaultValue={store?.name}
            placeholder='Store name'
            {...register('name', { required: 'Name is required' })}
          />
        </FormField>
        <FormField label='Phone'>
          <Input
            defaultValue={store?.phone}
            placeholder='Phone number'
            {...register('phone')}
          />
        </FormField>
      </div>
      <FormField label='Description'>
        <textarea
          defaultValue={store?.description}
          placeholder='Store description...'
          rows={3}
          className='w-full px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
          {...register('description')}
        />
      </FormField>
      <FormField label='Map Location'>
        <MapPicker
          initialPosition={store?.coordinates}
          mode='edit'
        />
      </FormField>
      <FormField label='Business Hours'>
        <BusinessHoursBuilder value={hours} onChange={setHours} mode='edit' />
      </FormField>
      <FormField label='Payment Methods'>
        <PaymentMethodToggles value={payments} onChange={setPayments} mode='edit' />
      </FormField>
    </div>
  )
}

function GalleryStep ({ storeId }) {
  const [photos, setPhotos] = useState({})

  return (
    <div className='space-y-4'>
      <div className='text-[13px] text-neutral-500 mb-2'>
        Upload photos for each category. These will be displayed on your public store profile.
      </div>
      <PhotoGallery
        photos={photos}
        onUpload={(cat, file) => setPhotos(prev => ({ ...prev, [cat]: [...(prev[cat] || []), file] }))}
        onDelete={(cat, idx) => setPhotos(prev => ({ ...prev, [cat]: prev[cat].filter((_, i) => i !== idx) }))}
        mode='edit'
      />
    </div>
  )
}

function LegalStep () {
  const [docs, setDocs] = useState({})

  return (
    <div className='space-y-4'>
      {['business_permit', 'dti_sec', 'bir', 'valid_id'].map((key) => (
        <DocumentUploadCard
          key={key}
          label={key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
          file={docs[key]}
          onUpload={(file) => setDocs(prev => ({ ...prev, [key]: file }))}
          onDelete={() => setDocs(prev => { const d = { ...prev }; delete d[key]; return d })}
          status={docs[key] ? 'uploaded' : 'pending'}
        />
      ))}
    </div>
  )
}

export default function AdminStoreEditPage () {
  const { id } = useParams()
  const router = useRouter()
  const hasAccess = usePermissionGuard('merchant.update')
  const {
    steps,
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,
    store,
    isLoading,
    isSubmitting,
    error,
    saveStep,
  } = useAdminStoreEdit(id)

  const { register, handleSubmit, formState: { errors } } = useForm()

  if (!hasAccess) return null

  if (isLoading) return <PageSkeleton />

  async function handleNext (data) {
    if (currentStep === steps.length - 1) {
      const ok = await saveStep(data)
      if (ok) router.push(`/admin/stores/${id}`)
    } else {
      nextStep()
    }
  }

  return (
    <div className='p-6'>
      <PageHeader
        title={`Edit Store: ${store?.name || '...'}`}
        subtitle='Update store information, photos, and legal documents'
        backHref={`/merchants`}
      />

      <div className='max-w-2xl mx-auto mt-6'>
        <MultiStepStepper steps={steps} currentStep={currentStep} onStepClick={setCurrentStep} />

        <form onSubmit={handleSubmit(handleNext)}>
          <div className='bg-white rounded-2xl border border-neutral-200 p-6 mt-4'>
            <div className='mb-5'>
              <h2 className='text-[16px] font-bold text-neutral-900'>{steps[currentStep]?.label}</h2>
              <div className='text-[12px] text-neutral-400'>Step {currentStep + 1} of {steps.length}</div>
            </div>

            {currentStep === 0 && <BusinessStep store={store} register={register} errors={errors} />}
            {currentStep === 1 && <GalleryStep storeId={id} />}
            {currentStep === 2 && <LegalStep />}

            {error && (
              <div className='mt-4 bg-error-light border border-error/20 rounded-lg px-3 py-2 text-[12px] text-error'>
                {error}
              </div>
            )}

            <div className='flex items-center justify-between mt-6 pt-5 border-t border-neutral-100'>
              <Button variant='outline' type='button' onClick={prevStep} disabled={currentStep === 0}>
                Back
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {currentStep === steps.length - 1
                  ? (isSubmitting ? 'Saving...' : 'Save Changes')
                  : 'Next Step'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
