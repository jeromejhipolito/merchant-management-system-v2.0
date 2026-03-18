'use client'

import { useState } from 'react'
import FileUpload from '@/components/ui/FileUpload'

const CAMPAIGN_DIMENSIONS = {
  image_banner: { width: 440, height: 634, label: '440 x 634px' },
  pop_up_ad: { width: 440, height: 634, label: '440 x 634px' }
}

export default function CampaignCreativeUpload ({ campaignType = 'image_banner', value, existingUrl, onImageChange, onLottieChange, error }) {
  const [uploadMode, setUploadMode] = useState('image')
  const dims = CAMPAIGN_DIMENSIONS[campaignType] || CAMPAIGN_DIMENSIONS.image_banner
  const previewUrl = value?.previewUrl || existingUrl || null

  function handleImageChange (payload) {
    onImageChange?.(payload)
    onLottieChange?.(null)
  }

  function handleLottieChange (payload) {
    onLottieChange?.(payload)
    onImageChange?.(null)
  }

  return (
    <div className='space-y-3'>
      <div className='flex items-center gap-2'>
        <button
          type='button'
          onClick={() => setUploadMode('image')}
          className={`px-3 py-1.5 text-[12px] font-semibold rounded-lg transition-colors ${
            uploadMode === 'image'
              ? 'bg-brand-50 text-brand-600 border border-brand-200'
              : 'bg-neutral-50 text-neutral-500 border border-neutral-200 hover:bg-neutral-100'
          }`}
        >
          Image
        </button>
        <button
          type='button'
          onClick={() => setUploadMode('lottie')}
          className={`px-3 py-1.5 text-[12px] font-semibold rounded-lg transition-colors ${
            uploadMode === 'lottie'
              ? 'bg-brand-50 text-brand-600 border border-brand-200'
              : 'bg-neutral-50 text-neutral-500 border border-neutral-200 hover:bg-neutral-100'
          }`}
        >
          Lottie Animation
        </button>
      </div>

      {uploadMode === 'image' && (
        <FileUpload
          text={<>Drop banner image or <span className='text-action font-semibold'>browse files</span></>}
          subtitle={`JPEG or PNG, min ${dims.label}, max 2MB`}
          accept='image/jpeg,image/png'
          preview={previewUrl}
          onChange={handleImageChange}
        />
      )}

      {uploadMode === 'lottie' && (
        <FileUpload
          text={<>Drop Lottie JSON or <span className='text-action font-semibold'>browse files</span></>}
          subtitle='JSON file, max 2MB'
          accept='application/json,.json'
          onChange={handleLottieChange}
        />
      )}

      {error && (
        <div className='text-[11px] text-error'>{error}</div>
      )}

      <div className='text-[11px] text-neutral-400'>
        {uploadMode === 'image'
          ? `Recommended: ${dims.label} portrait banner. Displays in mobile app home screen.`
          : 'Upload a Lottie JSON animation for dynamic campaign visuals.'}
      </div>
    </div>
  )
}
