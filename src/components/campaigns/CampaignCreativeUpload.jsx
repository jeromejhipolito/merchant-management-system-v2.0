'use client'

import { useState, useCallback } from 'react'
import FileUpload from '@/components/ui/FileUpload'
import ImageCropper from '@/components/ui/ImageCropper'

const CAMPAIGN_DIMENSIONS = {
  image_banner: { width: 440, height: 634, label: '440 x 634px' },
  pop_up_ad: { width: 440, height: 634, label: '440 x 634px' }
}

function checkDimensions (file, minWidth, minHeight) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const needsCrop = img.naturalWidth < minWidth || img.naturalHeight < minHeight ||
        Math.abs((img.naturalWidth / img.naturalHeight) - (minWidth / minHeight)) > 0.05
      resolve({ width: img.naturalWidth, height: img.naturalHeight, needsCrop })
    }
    img.onerror = () => resolve({ width: 0, height: 0, needsCrop: false })
    img.src = URL.createObjectURL(file)
  })
}

export default function CampaignCreativeUpload ({ campaignType = 'image_banner', value, existingUrl, onImageChange, onLottieChange, error }) {
  const [uploadMode, setUploadMode] = useState('image')
  const [cropSrc, setCropSrc] = useState(null)
  const [cropFileName, setCropFileName] = useState('')
  const dims = CAMPAIGN_DIMENSIONS[campaignType] || CAMPAIGN_DIMENSIONS.image_banner
  const previewUrl = value?.previewUrl || existingUrl || null
  const aspect = dims.width / dims.height

  const handleImageSelected = useCallback(async (payload) => {
    if (!payload?.file) return

    const { needsCrop } = await checkDimensions(payload.file, dims.width, dims.height)

    if (needsCrop) {
      setCropSrc(URL.createObjectURL(payload.file))
      setCropFileName(payload.file.name)
    } else {
      onImageChange?.(payload)
      onLottieChange?.(null)
    }
  }, [dims.width, dims.height, onImageChange, onLottieChange])

  const handleCropDone = useCallback((croppedFile, croppedUrl) => {
    onImageChange?.({ file: croppedFile, previewUrl: croppedUrl })
    onLottieChange?.(null)
    setCropSrc(null)
    setCropFileName('')
  }, [onImageChange, onLottieChange])

  const handleCropCancel = useCallback(() => {
    setCropSrc(null)
    setCropFileName('')
  }, [])

  const [lottieSelected, setLottieSelected] = useState(false)

  function handleLottieChange (payload) {
    onLottieChange?.(payload)
    onImageChange?.(null)
    setLottieSelected(!!payload?.file)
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
          onChange={handleImageSelected}
          onRemove={previewUrl ? () => onImageChange?.(null) : undefined}
        />
      )}

      {uploadMode === 'lottie' && (
        lottieSelected
          ? (
            <div className='border border-neutral-200 rounded-lg p-4 flex items-center gap-3 bg-neutral-50'>
              <div className='w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0'>
                <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-purple-600'>
                  <polygon points='5 3 19 12 5 21 5 3' />
                </svg>
              </div>
              <div className='flex-1 min-w-0'>
                <div className='text-[13px] font-semibold text-neutral-800'>Lottie Animation Selected</div>
                <div className='text-[11px] text-neutral-400'>Ready to upload with campaign</div>
              </div>
              <button type='button' onClick={() => { onLottieChange?.(null); setLottieSelected(false) }} className='text-[11px] text-error hover:underline'>Remove</button>
            </div>
            )
          : (
            <FileUpload
              text={<>Drop Lottie JSON or <span className='text-action font-semibold'>browse files</span></>}
              subtitle='JSON file, max 2MB'
              accept='application/json,.json'
              onChange={handleLottieChange}
            />
            )
      )}

      {error && (
        <div className='text-[11px] text-error'>{error}</div>
      )}

      <div className='text-[11px] text-neutral-400'>
        {uploadMode === 'image'
          ? `Recommended: ${dims.label} portrait banner. Displays in mobile app home screen.`
          : 'Upload a Lottie JSON animation for dynamic campaign visuals.'}
      </div>

      {cropSrc && (
        <ImageCropper
          src={cropSrc}
          fileName={cropFileName}
          aspect={aspect}
          outputWidth={dims.width}
          outputHeight={dims.height}
          onCropDone={handleCropDone}
          onCancel={handleCropCancel}
        />
      )}
    </div>
  )
}
