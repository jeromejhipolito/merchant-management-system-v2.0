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
    >
      <div className={`relative z-[60] w-full ${sizeMap[size]} bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200`}>
        {(icon || title) && (
          <div className={`px-6 pt-6 pb-4 ${icon ? 'flex flex-col items-center text-center' : ''}`}>
            {icon && (
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${iconColors[iconColor]}`}>
                {icon}
              </div>
            )}
            {title && <h2 className='font-display text-[18px] font-bold text-neutral-900 mb-1'>{title}</h2>}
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
