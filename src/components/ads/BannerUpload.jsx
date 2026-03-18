'use client'
import { useState, useRef, useCallback, useEffect } from 'react'
import ReactCrop from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'

function getCroppedBlob (image, crop, fileName) {
  const canvas = document.createElement('canvas')
  const scaleX = image.naturalWidth / image.width
  const scaleY = image.naturalHeight / image.height
  canvas.width = Math.round(crop.width * scaleX)
  canvas.height = Math.round(crop.height * scaleY)
  const ctx = canvas.getContext('2d')

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    canvas.width,
    canvas.height
  )

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return resolve(null)
      const ext = fileName.split('.').pop()?.toLowerCase() || 'png'
      const mime = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png'
      resolve(new File([blob], fileName, { type: mime }))
    }, fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') ? 'image/jpeg' : 'image/png', 0.92)
  })
}

function centerCrop (mediaWidth, mediaHeight, aspect) {
  const mediaAspect = mediaWidth / mediaHeight
  let cropWidth, cropHeight
  if (mediaAspect > aspect) {
    cropHeight = mediaHeight
    cropWidth = cropHeight * aspect
  } else {
    cropWidth = mediaWidth
    cropHeight = cropWidth / aspect
  }
  return {
    unit: 'px',
    x: (mediaWidth - cropWidth) / 2,
    y: (mediaHeight - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight,
  }
}

export default function BannerUpload ({ onChange, selectedLocation, existingBannerUrl, error, placementRequired = true }) {
  const [preview, setPreview] = useState(null)
  const [originalFile, setOriginalFile] = useState(null)
  const [crop, setCrop] = useState(null)
  const [showCropper, setShowCropper] = useState(false)
  const [isLottie, setIsLottie] = useState(false)
  const [fileName, setFileName] = useState('')
  const imgRef = useRef(null)
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const placementWidth = selectedLocation?.width ? Number(selectedLocation.width) : null
  const placementHeight = selectedLocation?.height ? Number(selectedLocation.height) : null
  const aspect = placementWidth && placementHeight ? placementWidth / placementHeight : null

  useEffect(() => {
    if (!existingBannerUrl || preview) return
    setPreview(existingBannerUrl)
  }, [existingBannerUrl, preview])

  const handleFile = useCallback((file) => {
    if (!file) return
    setFileName(file.name)

    if (file.name.endsWith('.json')) {
      setIsLottie(true)
      setPreview(null)
      setShowCropper(false)
      onChange(file)
      return
    }

    setIsLottie(false)
    setOriginalFile(file)
    const url = URL.createObjectURL(file)
    setPreview(url)
    setShowCropper(true)
  }, [])


  const handleFileInput = (e) => {
    handleFile(e.target.files?.[0] || null)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    handleFile(e.dataTransfer.files?.[0] || null)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const onImageLoad = useCallback((e) => {
    imgRef.current = e.currentTarget
    const { width, height } = e.currentTarget
    setCrop(centerCrop(width, height, aspect || width / height))
  }, [aspect])

  const handleCropComplete = async () => {
    if (!imgRef.current || !crop) return
    const cropped = await getCroppedBlob(imgRef.current, crop, originalFile?.name || 'banner.png')
    if (cropped) {
      onChange(cropped)
      const url = URL.createObjectURL(cropped)
      setPreview(url)
    }
    setShowCropper(false)
  }

  const handleCancelCrop = () => {
    setShowCropper(false)
    setPreview(null)
    setOriginalFile(null)
    setFileName('')
    setCrop(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleRemove = () => {
    setPreview(null)
    setOriginalFile(null)
    setCrop(null)
    setShowCropper(false)
    setIsLottie(false)
    setFileName('')
    onChange(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleRecrop = () => {
    if (!originalFile) return
    const url = URL.createObjectURL(originalFile)
    setPreview(url)
    setShowCropper(true)
  }

  return (
    <div className='flex flex-col gap-3'>
      {placementWidth && placementHeight && (
        <div className='flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-blue-500 flex-shrink-0'>
            <rect x='3' y='3' width='18' height='18' rx='2' /><circle cx='8.5' cy='8.5' r='1.5' /><polyline points='21 15 16 10 5 21' />
          </svg>
          <span className='text-[11px] text-blue-700'>
            Recommended: <strong>{placementWidth} &times; {placementHeight} px</strong> (aspect ratio {placementWidth}:{placementHeight})
          </span>
        </div>
      )}

      {!showCropper && !preview && !isLottie && (
        (!aspect && placementRequired) ? (
          <div className='flex flex-col items-center justify-center gap-2 border-2 border-dashed border-amber-300 bg-amber-50/50 rounded-xl px-4 py-8'>
            <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-amber-400'>
              <circle cx='12' cy='12' r='10' />
              <line x1='12' y1='8' x2='12' y2='12' />
              <line x1='12' y1='16' x2='12.01' y2='16' />
            </svg>
            <p className='text-[13px] font-medium text-amber-700 text-center'>Select a placement type first</p>
            <p className='text-[11px] text-amber-500 text-center'>The crop area will be locked to the placement dimensions</p>
          </div>
        ) : (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-xl px-4 py-8 cursor-pointer transition-all ${
              isDragging
                ? 'border-brand-400 bg-brand-50/50'
                : 'border-neutral-300 bg-neutral-50/50 hover:border-neutral-400 hover:bg-neutral-50'
            }`}
          >
            <svg width='32' height='32' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-400'>
              <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
              <polyline points='17 8 12 3 7 8' />
              <line x1='12' y1='3' x2='12' y2='15' />
            </svg>
            <div className='text-center'>
              <p className='text-[13px] font-medium text-neutral-600'>Drop your image here or click to browse</p>
              <p className='text-[11px] text-neutral-400 mt-0.5'>JPG, PNG, or Lottie JSON &middot; Max 5MB</p>
            </div>
            <input
              ref={fileInputRef}
              type='file'
              accept='.jpg,.jpeg,.png,.json'
              onChange={handleFileInput}
              className='hidden'
            />
          </div>
        )
      )}

      {!showCropper && preview && !isLottie && (
        <div className='relative'>
          <div className='border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50'>
            <img
              src={preview}
              alt='Banner preview'
              className='w-full h-auto max-h-[280px] object-contain'
            />
          </div>
          <div className='flex items-center gap-2 mt-2'>
            {fileName && <span className='text-[11px] text-neutral-500 flex-1 truncate'>{fileName}</span>}
            {originalFile && (
              <button
                type='button'
                onClick={handleRecrop}
                className='inline-flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:text-brand-700 transition-colors'
              >
                <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                  <path d='M6.13 1L6 16a2 2 0 0 0 2 2h15' />
                  <path d='M1 6.13L16 6a2 2 0 0 1 2 2v15' />
                </svg>
                Re-crop
              </button>
            )}
            <button
              type='button'
              onClick={handleRemove}
              className='inline-flex items-center gap-1 text-[11px] font-medium text-red-500 hover:text-red-600 transition-colors'
            >
              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                <line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' />
              </svg>
              Remove
            </button>
          </div>
        </div>
      )}

      {!showCropper && isLottie && fileName && (
        <div className='flex items-center gap-3 p-3 bg-neutral-50 border border-neutral-200 rounded-xl'>
          <div className='w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0'>
            <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-purple-600'>
              <path d='M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z' />
              <polyline points='13 2 13 9 20 9' />
            </svg>
          </div>
          <div className='flex-1 min-w-0'>
            <p className='text-[13px] font-medium text-neutral-700 truncate'>{fileName}</p>
            <p className='text-[11px] text-purple-600'>Lottie Animation</p>
          </div>
          <button
            type='button'
            onClick={handleRemove}
            className='text-[11px] font-medium text-red-500 hover:text-red-600 transition-colors'
          >
            Remove
          </button>
        </div>
      )}

      {showCropper && preview && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm'>
          <div className='bg-white rounded-2xl shadow-2xl max-w-[700px] w-full mx-4 overflow-hidden'>
            <div className='flex items-center justify-between px-5 py-4 border-b border-neutral-200'>
              <div>
                <h3 className='text-[15px] font-semibold text-neutral-900'>Crop Banner Image</h3>
                <p className='text-[12px] text-neutral-500 mt-0.5'>
                  {placementWidth && placementHeight
                    ? <>Aspect ratio locked to {placementWidth} &times; {placementHeight} px</>
                    : 'Adjust the crop area then apply'}
                </p>
              </div>
            </div>
            <div className='p-5 flex items-center justify-center bg-neutral-100' style={{ maxHeight: '60vh', overflow: 'auto' }}>
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                aspect={aspect}
                locked={!!aspect}
                className='max-w-full'
              >
                <img
                  src={preview}
                  alt='Crop preview'
                  onLoad={onImageLoad}
                  style={{ maxWidth: '100%', maxHeight: '55vh' }}
                />
              </ReactCrop>
            </div>
            <div className='flex items-center justify-end gap-3 px-5 py-4 border-t border-neutral-200'>
              <button
                type='button'
                onClick={handleCancelCrop}
                className='px-4 py-2 text-[13px] font-medium text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={handleCropComplete}
                className='inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white text-[13px] font-semibold rounded-lg hover:bg-brand-700 transition-colors'
              >
                <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
                  <polyline points='20 6 9 17 4 12' />
                </svg>
                Apply Crop
              </button>
            </div>
          </div>
        </div>
      )}

      <input
        ref={!preview && !isLottie ? undefined : fileInputRef}
        type='file'
        accept='.jpg,.jpeg,.png,.json'
        onChange={handleFileInput}
        className='hidden'
      />
    </div>
  )
}
