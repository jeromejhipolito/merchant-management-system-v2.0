'use client'

import { useParams, useRouter } from 'next/navigation'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import PhotoGallery from '@/components/ui/PhotoGallery'
import Button from '@/components/ui/Button'
import useStoreReview from '@/hooks/useStoreReview'

export default function StoreReviewGalleryPage () {
  const { id } = useParams()
  const router = useRouter()
  const { review, isLoading } = useStoreReview(id)

  if (isLoading) return <PageSkeleton />

  const photos = review?.gallery || {}

  return (
    <div className='p-6'>
      <PageHeader
        title='Gallery Review'
        subtitle={`Reviewing photos for: ${review?.merchant?.name || '...'}`}
        backHref={`/store-reviews/${id}/business`}
      />

      <div className='max-w-3xl mx-auto mt-2'>
        <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
          <div className='mb-5 flex items-center justify-between'>
            <div>
              <h2 className='text-[16px] font-bold text-neutral-900'>Business Photos</h2>
              <div className='text-[12px] text-neutral-400'>
                {Object.values(photos).flat().length} photos submitted
              </div>
            </div>
          </div>

          {Object.keys(photos).length === 0 ? (
            <div className='text-center py-10 text-[13px] text-neutral-400'>
              No photos were uploaded for this review.
            </div>
          ) : (
            <PhotoGallery
              photos={photos}
              mode='display'
            />
          )}
        </div>

        <div className='flex justify-end gap-3 mt-4'>
          <Button variant='outline' onClick={() => router.push(`/store-reviews/${id}/business`)}>
            Back
          </Button>
          <Button onClick={() => router.push(`/store-reviews/${id}/legal`)}>
            Review Legal Documents
          </Button>
        </div>
      </div>
    </div>
  )
}
