'use client'

import { useEffect, useCallback } from 'react'

const widthMap = {
  sm: 'max-w-[380px]',
  md: 'max-w-[480px]',
  lg: 'max-w-[640px]',
  xl: 'max-w-[800px]',
}

export default function Sheet ({ open, onClose, title, description, width = 'md', children, footer }) {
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

  return (
    <div
      className='fixed inset-0 bg-black/30 backdrop-blur-sm z-50'
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={`absolute right-0 top-0 h-full w-full ${widthMap[width]} bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-out`}>
        <div className='flex items-center justify-between px-6 py-4 border-b border-neutral-100'>
          <div>
            {title && <h2 className='text-[16px] font-bold text-neutral-900 font-display'>{title}</h2>}
            {description && <p className='text-[12px] text-neutral-500 mt-0.5'>{description}</p>}
          </div>
          <button
            type='button'
            onClick={onClose}
            className='w-8 h-8 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 cursor-pointer bg-transparent border-none transition-colors'
          >
            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
              <line x1='18' y1='6' x2='6' y2='18' />
              <line x1='6' y1='6' x2='18' y2='18' />
            </svg>
          </button>
        </div>

        <div className='flex-1 overflow-y-auto px-6 py-5'>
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
