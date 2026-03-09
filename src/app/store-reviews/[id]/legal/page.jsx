'use client'

import { useParams, useRouter } from 'next/navigation'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import DocumentUploadCard from '@/components/ui/DocumentUploadCard'
import Button from '@/components/ui/Button'
import useStoreReview from '@/hooks/useStoreReview'

const DOCUMENT_TYPES = [
  { key: 'business_permit', label: 'Business Permit', description: 'Mayor\'s permit / business license' },
  { key: 'dti_sec', label: 'DTI / SEC Registration', description: 'Business registration certificate' },
  { key: 'bir', label: 'BIR Certificate', description: 'Bureau of Internal Revenue certificate' },
  { key: 'valid_id', label: 'Valid Government ID', description: 'Authorized representative identification' },
]

export default function StoreReviewLegalPage () {
  const { id } = useParams()
  const router = useRouter()
  const { review, isLoading } = useStoreReview(id)

  if (isLoading) return <PageSkeleton />

  const legalDocs = review?.legal_docs || {}
  const uploadedCount = DOCUMENT_TYPES.filter(d => legalDocs[d.key]).length

  return (
    <div className='p-6'>
      <PageHeader
        title='Legal Documents Review'
        subtitle={`Reviewing documents for: ${review?.merchant?.name || '...'}`}
        backHref={`/store-reviews/${id}/gallery`}
      />

      <div className='max-w-2xl mx-auto mt-2'>
        <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
          <div className='mb-5 flex items-center justify-between'>
            <div>
              <h2 className='text-[16px] font-bold text-neutral-900'>Submitted Documents</h2>
              <div className='text-[12px] text-neutral-400'>{uploadedCount} of {DOCUMENT_TYPES.length} documents uploaded</div>
            </div>
            <div className={`text-[12px] font-bold px-3 py-1 rounded-full ${
              uploadedCount === DOCUMENT_TYPES.length
                ? 'bg-success-light text-success'
                : 'bg-warning-light text-warning'
            }`}>
              {uploadedCount === DOCUMENT_TYPES.length ? 'Complete' : `${DOCUMENT_TYPES.length - uploadedCount} missing`}
            </div>
          </div>

          <div className='space-y-4'>
            {DOCUMENT_TYPES.map((doc) => {
              const docData = legalDocs[doc.key]
              return (
                <DocumentUploadCard
                  key={doc.key}
                  label={doc.label}
                  description={doc.description}
                  file={docData}
                  status={docData ? 'uploaded' : 'pending'}
                  disabled
                />
              )
            })}
          </div>
        </div>

        <div className='flex justify-end gap-3 mt-4'>
          <Button variant='outline' onClick={() => router.push(`/store-reviews/${id}/gallery`)}>
            Back
          </Button>
          <Button onClick={() => router.push(`/store-reviews/${id}`)}>
            Go to Decision
          </Button>
        </div>
      </div>
    </div>
  )
}
