'use client'

import { useState, useRef } from 'react'

const DEFAULT_CATEGORIES = [
  { key: 'general', label: 'General' },
  { key: 'exterior', label: 'Exterior' },
  { key: 'interior', label: 'Interior' },
  { key: 'menu', label: 'Menu' },
]

function UploadZone ({ onUpload, disabled }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  function handleDrop (e) {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    files.forEach(f => onUpload?.(f))
  }

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); !disabled && setIsDragging(true) }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors min-h-[80px] ${
        isDragging ? 'border-brand-400 bg-brand-50' : 'border-neutral-200 hover:border-brand-300 hover:bg-neutral-50'
      } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='1.5'>
        <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
        <polyline points='17 8 12 3 7 8' />
        <line x1='12' y1='3' x2='12' y2='15' />
      </svg>
      <span className='text-[11px] text-neutral-400'>Upload photo</span>
      <input
        ref={inputRef}
        type='file'
        accept='image/*'
        multiple
        className='hidden'
        disabled={disabled}
        onChange={(e) => {
          Array.from(e.target.files || []).forEach(f => onUpload?.(f))
          e.target.value = ''
        }}
      />
    </div>
  )
}

function PhotoItem ({ photo, onDelete, mode, disabled }) {
  const [isHovered, setIsHovered] = useState(false)
  const src = typeof photo === 'string' ? photo : photo.url || URL.createObjectURL(photo)

  return (
    <div
      className='relative rounded-lg overflow-hidden border border-neutral-200 group aspect-square bg-neutral-100'
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <img src={src} alt='' className='w-full h-full object-cover' />
      {mode === 'edit' && !disabled && isHovered && (
        <button
          onClick={() => onDelete?.()}
          className='absolute top-1.5 right-1.5 w-6 h-6 bg-error rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors'
        >
          <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='white' strokeWidth='3'>
            <line x1='18' y1='6' x2='6' y2='18' />
            <line x1='6' y1='6' x2='18' y2='18' />
          </svg>
        </button>
      )}
    </div>
  )
}

export default function PhotoGallery ({
  categories = DEFAULT_CATEGORIES,
  photos = {},
  onUpload,
  onDelete,
  mode = 'edit',
  disabled = false
}) {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.key)

  const currentPhotos = photos[activeCategory] || []

  return (
    <div>
      <div className='flex items-center gap-2 mb-4 flex-wrap'>
        {categories.map((cat) => {
          const count = (photos[cat.key] || []).length
          return (
            <button
              key={cat.key}
              onClick={() => setActiveCategory(cat.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                activeCategory === cat.key
                  ? 'bg-brand-600 text-white'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              {cat.label}
              {count > 0 && (
                <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold ${
                  activeCategory === cat.key ? 'bg-white/20 text-white' : 'bg-neutral-300 text-neutral-700'
                }`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className='grid grid-cols-4 gap-3 max-sm:grid-cols-2'>
        {currentPhotos.map((photo, i) => (
          <PhotoItem
            key={photo.id || i}
            photo={photo}
            mode={mode}
            disabled={disabled}
            onDelete={() => onDelete?.(activeCategory, photo.id || i)}
          />
        ))}
        {mode === 'edit' && !disabled && (
          <UploadZone
            onUpload={(file) => onUpload?.(activeCategory, file)}
            disabled={disabled}
          />
        )}
        {currentPhotos.length === 0 && mode !== 'edit' && (
          <div className='col-span-4 text-center py-8 text-[13px] text-neutral-400'>
            No photos in this category
          </div>
        )}
      </div>
    </div>
  )
}
