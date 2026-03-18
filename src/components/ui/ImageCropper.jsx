'use client'

import { useState, useRef, useCallback } from 'react'
import ReactCrop from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'

function getCroppedBlob (image, crop, fileName, outputWidth, outputHeight) {
  const canvas = document.createElement('canvas')
  const scaleX = image.naturalWidth / image.width
  const scaleY = image.naturalHeight / image.height
  const srcW = crop.width * scaleX
  const srcH = crop.height * scaleY
  canvas.width = outputWidth || srcW
  canvas.height = outputHeight || srcH
  const ctx = canvas.getContext('2d')
  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    srcW,
    srcH,
    0,
    0,
    canvas.width,
    canvas.height
  )
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) return
      blob.name = fileName
      resolve(blob)
    }, 'image/jpeg', 0.95)
  })
}

export default function ImageCropper ({ src, fileName, aspect, outputWidth, outputHeight, onCropDone, onCancel }) {
  const imgRef = useRef(null)
  const [crop, setCrop] = useState()
  const [completedCrop, setCompletedCrop] = useState(null)

  const onImageLoad = useCallback((e) => {
    const { width, height } = e.currentTarget
    let cropW, cropH
    if (aspect) {
      if (width / height > aspect) {
        cropH = height * 0.9
        cropW = cropH * aspect
      } else {
        cropW = width * 0.9
        cropH = cropW / aspect
      }
    } else {
      cropW = width * 0.9
      cropH = height * 0.9
    }
    const x = (width - cropW) / 2
    const y = (height - cropH) / 2
    const initial = { unit: 'px', x, y, width: cropW, height: cropH }
    setCrop(initial)
    setCompletedCrop(initial)
  }, [aspect])

  const handleCrop = useCallback(async () => {
    if (!completedCrop || !imgRef.current) return
    const blob = await getCroppedBlob(imgRef.current, completedCrop, fileName, outputWidth, outputHeight)
    const file = new File([blob], fileName, { type: 'image/jpeg' })
    onCropDone(file, URL.createObjectURL(blob))
  }, [completedCrop, fileName, outputWidth, outputHeight, onCropDone])

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60'>
      <div className='bg-white rounded-xl p-5 max-w-[600px] w-full mx-4 max-h-[90vh] flex flex-col'>
        <div className='flex items-center justify-between mb-4'>
          <div className='text-[15px] font-semibold text-neutral-800'>Crop Image</div>
          <button type='button' onClick={onCancel} className='w-7 h-7 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 border-none bg-transparent cursor-pointer'>
            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
          </button>
        </div>
        <div className='flex-1 min-h-0 overflow-hidden flex items-center justify-center bg-neutral-100 rounded-lg mb-4'>
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={aspect}
          >
            <img ref={imgRef} src={src} alt='Crop preview' onLoad={onImageLoad} style={{ maxHeight: '55vh', maxWidth: '100%', display: 'block' }} />
          </ReactCrop>
        </div>
        <div className='flex items-center justify-between'>
          <div className='text-[11px] text-neutral-400'>
            {outputWidth && outputHeight
              ? <>{outputWidth} × {outputHeight}px · Aspect ratio locked</>
              : 'Drag to adjust the crop area'}
          </div>
          <div className='flex items-center gap-2'>
            <button type='button' onClick={onCancel} className='px-4 py-2 text-[13px] font-medium text-neutral-600 bg-neutral-100 rounded-lg border-none cursor-pointer hover:bg-neutral-200'>
              Cancel
            </button>
            <button type='button' onClick={handleCrop} className='px-4 py-2 text-[13px] font-medium text-white bg-brand-600 rounded-lg border-none cursor-pointer hover:bg-brand-700'>
              Apply Crop
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
