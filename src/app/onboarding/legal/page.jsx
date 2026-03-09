'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import MultiStepStepper from '@/components/ui/MultiStepStepper'
import DocumentUploadCard from '@/components/ui/DocumentUploadCard'
import Button from '@/components/ui/Button'
import useOnboarding from '@/hooks/useOnboarding'

const STEPS = [
  { key: 'legal', label: 'Legal Docs' },
  { key: 'billing', label: 'Billing' },
  { key: 'business', label: 'Business' },
  { key: 'contract', label: 'Contract' },
]

const DOCUMENT_TYPES = [
  {
    key: 'business_permit',
    label: 'Business Permit',
    description: 'Current year business permit from your local government',
    accept: '.pdf,.jpg,.jpeg,.png'
  },
  {
    key: 'dti_sec',
    label: 'DTI / SEC Registration',
    description: 'DTI certificate for sole proprietors or SEC for corporations',
    accept: '.pdf,.jpg,.jpeg,.png'
  },
  {
    key: 'bir',
    label: 'BIR Certificate',
    description: 'Certificate of Registration from Bureau of Internal Revenue',
    accept: '.pdf,.jpg,.jpeg,.png'
  },
  {
    key: 'valid_id',
    label: 'Valid Government ID',
    description: 'Any government-issued photo ID of the authorized representative',
    accept: '.jpg,.jpeg,.png'
  },
]

export default function OnboardingLegalPage () {
  const router = useRouter()
  const { isSubmitting, submitError, submitStep } = useOnboarding()
  const [files, setFiles] = useState({})

  function handleUpload (key, file) {
    setFiles(prev => ({ ...prev, [key]: file }))
  }

  function handleDelete (key) {
    setFiles(prev => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  async function handleNext () {
    const fileList = Object.values(files)
    await submitStep({ documents: files, files: fileList })
    if (!submitError) router.push('/onboarding/billing')
  }

  const allUploaded = DOCUMENT_TYPES.every(d => files[d.key])

  return (
    <div className='min-h-screen bg-neutral-50'>
      <div className='max-w-2xl mx-auto px-6 py-10'>
        <div className='mb-8'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Merchant Onboarding</h1>
          <p className='text-[14px] text-neutral-500'>Complete each step to activate your merchant account</p>
        </div>

        <MultiStepStepper steps={STEPS} currentStep={0} />

        <div className='bg-white rounded-2xl border border-neutral-200 p-6 mt-6'>
          <div className='mb-6'>
            <h2 className='text-[18px] font-bold text-neutral-900 mb-1'>Legal Documents</h2>
            <p className='text-[13px] text-neutral-500'>
              Please upload the following required documents for verification. Files must be clear and legible.
            </p>
          </div>

          <div className='grid grid-cols-1 gap-4'>
            {DOCUMENT_TYPES.map((doc) => (
              <DocumentUploadCard
                key={doc.key}
                label={doc.label}
                description={doc.description}
                accept={doc.accept}
                file={files[doc.key]}
                onUpload={(file) => handleUpload(doc.key, file)}
                onDelete={() => handleDelete(doc.key)}
                status={files[doc.key] ? 'uploaded' : 'pending'}
              />
            ))}
          </div>

          {submitError && (
            <div className='mt-4 p-3 bg-error-light text-error text-[13px] rounded-lg'>{submitError}</div>
          )}

          <div className='flex items-center justify-between mt-6 pt-5 border-t border-neutral-100'>
            <div className='text-[12px] text-neutral-400'>
              {Object.keys(files).length} of {DOCUMENT_TYPES.length} documents uploaded
            </div>
            <div className='flex gap-3'>
              <Button variant='outline' disabled>Back</Button>
              <Button onClick={handleNext} disabled={!allUploaded || isSubmitting}>
                {isSubmitting ? 'Uploading...' : 'Next Step'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
