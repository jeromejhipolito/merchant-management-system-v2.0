'use client'

import { useState, useRef } from 'react'

const statusConfig = {
  pending: { label: 'Pending', color: 'bg-warning-light text-warning' },
  uploaded: { label: 'Uploaded', color: 'bg-success-light text-success' },
  rejected: { label: 'Rejected', color: 'bg-error-light text-error' },
}

function FilePreview ({ file }) {
  const isPDF = file?.type === 'application/pdf' || file?.name?.endsWith('.pdf')
  const isImage = file?.type?.startsWith('image/')

  if (isPDF) {
    return (
      <div className='w-10 h-10 bg-error-light rounded-lg flex items-center justify-center flex-shrink-0'>
        <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#ef4444' strokeWidth='1.5'>
          <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
          <polyline points='14 2 14 8 20 8' />
          <line x1='16' y1='13' x2='8' y2='13' />
          <line x1='16' y1='17' x2='8' y2='17' />
          <polyline points='10 9 9 9 8 9' />
        </svg>
      </div>
    )
  }

  if (isImage) {
    const url = file instanceof File ? URL.createObjectURL(file) : file.url || file
    return (
      <div className='w-10 h-10 rounded-lg overflow-hidden border border-neutral-200 flex-shrink-0'>
        <img src={url} alt='' className='w-full h-full object-cover' />
      </div>
    )
  }

  return (
    <div className='w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center flex-shrink-0'>
      <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='1.5'>
        <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
        <polyline points='14 2 14 8 20 8' />
      </svg>
    </div>
  )
}

export default function DocumentUploadCard ({
  label,
  description,
  accept = '.pdf,.jpg,.jpeg,.png',
  file,
  onUpload,
  onDelete,
  status = 'pending',
  disabled = false,
  rejectionNote
}) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [progress, setProgress] = useState(null)

  const cfg = statusConfig[status] || statusConfig.pending
  const hasFile = !!file

  function handleFile (f) {
    if (!f || disabled) return
    setProgress(0)
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(interval); setProgress(null); return 100 }
        return p + 20
      })
    }, 100)
    onUpload?.(f)
  }

  function handleDrop (e) {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }

  return (
    <div className={`rounded-xl border transition-colors ${
      status === 'rejected' ? 'border-error/40 bg-error-light/30' : 'border-neutral-200 bg-surface-base'
    } p-4`}>
      <div className='flex items-start justify-between mb-3'>
        <div className='flex-1 min-w-0'>
          <div className='flex items-center gap-2 mb-0.5'>
            <span className='text-[13px] font-semibold text-neutral-900'>{label}</span>
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${cfg.color}`}>
              {cfg.label}
            </span>
          </div>
          {description && (
            <div className='text-[11px] text-neutral-500'>{description}</div>
          )}
        </div>
      </div>

      {status === 'rejected' && rejectionNote && (
        <div className='mb-3 bg-error-light border border-error/20 rounded-lg px-3 py-2 text-[12px] text-error'>
          <span className='font-semibold'>Rejected: </span>{rejectionNote}
        </div>
      )}

      {hasFile ? (
        <div className='flex items-center gap-3 bg-neutral-50 rounded-lg px-3 py-2.5'>
          <FilePreview file={file} />
          <div className='flex-1 min-w-0'>
            <div className='text-[12px] font-semibold text-neutral-700 truncate'>
              {file?.name || 'Uploaded file'}
            </div>
            {file?.size && (
              <div className='text-[11px] text-neutral-400'>
                {(file.size / 1024).toFixed(1)} KB
              </div>
            )}
            {progress !== null && (
              <div className='mt-1.5 h-1 bg-neutral-200 rounded-full overflow-hidden'>
                <div
                  className='h-full bg-brand-600 rounded-full transition-all duration-100'
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </div>
          {!disabled && (
            <button
              onClick={onDelete}
              className='w-7 h-7 bg-error-light rounded-lg flex items-center justify-center hover:bg-error/20 transition-colors flex-shrink-0'
            >
              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='#ef4444' strokeWidth='2.5'>
                <line x1='18' y1='6' x2='6' y2='18' />
                <line x1='6' y1='6' x2='18' y2='18' />
              </svg>
            </button>
          )}
        </div>
      ) : (
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); !disabled && setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 py-5 cursor-pointer transition-colors ${
            isDragging ? 'border-brand-400 bg-brand-50' : 'border-neutral-200 hover:border-brand-300 hover:bg-neutral-50'
          } ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='1.5'>
            <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
            <polyline points='17 8 12 3 7 8' />
            <line x1='12' y1='3' x2='12' y2='15' />
          </svg>
          <div className='text-center'>
            <div className='text-[12px] font-semibold text-neutral-600'>Click or drag to upload</div>
            <div className='text-[11px] text-neutral-400'>{accept.replace(/\./g, '').toUpperCase()}</div>
          </div>
          <input
            ref={inputRef}
            type='file'
            accept={accept}
            className='hidden'
            disabled={disabled}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = '' }}
          />
        </div>
      )}
    </div>
  )
}
