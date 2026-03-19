'use client'

import { useEffect, useCallback } from 'react'

const sizeMap = {
  sm: 'max-w-[380px]',
  md: 'max-w-[480px]',
  lg: 'max-w-[640px]',
  xl: 'max-w-[800px]',
}

export default function GenericModal ({ open, onClose, title, description, size = 'md', children, footer, icon, iconColor = 'brand' }) {
  const handleEsc = useCallback((e) => {
    if (e.key === 'Escape') onClose?.()
  }, [onClose])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', handleEsc)
    }
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', handleEsc)
    }
  }, [open, handleEsc])

  if (!open) return null

  const iconColors = {
    brand: 'bg-brand-50 text-brand-600',
    success: 'bg-success-light text-success',
    error: 'bg-error-light text-error',
    warning: 'bg-warning-light text-warning',
    info: 'bg-info-light text-info',
  }

  return (
    <div
      className='fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4'
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
      role='presentation'
    >
      <div
        className={`relative z-[60] w-full ${sizeMap[size]} bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200`}
        role='dialog'
        aria-modal='true'
        aria-labelledby={title ? 'modal-title' : undefined}
      >
        <button
          onClick={onClose}
          className='absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 cursor-pointer z-10'
          aria-label='Close modal'
        >
          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' /></svg>
        </button>
        {(icon || title) && (
          <div className={`px-6 pt-6 pb-4 ${icon ? 'flex flex-col items-center text-center' : ''}`}>
            {icon && (
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${iconColors[iconColor]}`}>
                {icon}
              </div>
            )}
            {title && <h2 id='modal-title' className='font-display text-[18px] font-bold text-neutral-900 mb-1'>{title}</h2>}
            {description && <p className='text-[14px] text-neutral-600 leading-relaxed'>{description}</p>}
          </div>
        )}

        <div className='px-6 pb-4'>
          {children}
        </div>

        {footer && (
          <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-100'>
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
