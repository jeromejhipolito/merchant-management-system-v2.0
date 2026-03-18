'use client'
import { useEffect, useState } from 'react'

function ModalBackdrop ({ onClose }) {
  return (
    <div
      className='fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4'
      onClick={onClose}
    />
  )
}

function DeleteModal ({ title, message, onClose, onConfirm, isLoading, consequences, confirmText, children }) {
  const [typed, setTyped] = useState('')
  const needsConfirmText = !!confirmText
  const canDelete = !needsConfirmText || typed === confirmText

  return (
    <div className='relative z-[60] w-full max-w-[420px] bg-white rounded-2xl shadow-xl overflow-hidden'>
      {/* Icon + Title */}
      <div className='flex flex-col items-center text-center px-6 pt-8 pb-4'>
        <div className='w-14 h-14 rounded-full bg-[#FEE2E2] flex items-center justify-center mb-4'>
          <svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='#EF4444' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
            <polyline points='3 6 5 6 21 6'/>
            <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'/>
            <line x1='10' y1='11' x2='10' y2='17'/>
            <line x1='14' y1='11' x2='14' y2='17'/>
          </svg>
        </div>
        <h2 className='font-display text-[18px] font-bold text-neutral-900 mb-2'>{title || 'Delete Merchant?'}</h2>
        <p className='text-[14px] text-neutral-600 leading-relaxed'>
          {message || <span>Are you sure you want to delete <strong>Jollibee Food Corp</strong>? This action cannot be undone. All associated stores, ads, and coupons will also be permanently removed.</span>}
        </p>
      </div>

      {consequences && consequences.length > 0 && (
        <div className='px-6 pb-4'>
          <div className='bg-[#FEE2E2] border border-[#FCA5A5] rounded-lg p-3.5'>
            <div className='flex items-center gap-1.5 text-[11px] font-bold text-[#EF4444] mb-2'>
              <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><circle cx='12' cy='12' r='10'/><line x1='12' y1='8' x2='12' y2='12'/><line x1='12' y1='16' x2='12.01' y2='16'/></svg>
              Warning:
            </div>
            <div className='flex flex-col gap-1.5'>
              {consequences.map((item) => (
                <div key={item} className='flex items-center gap-1.5 text-[12px] text-[#7F1D1D]'>
                  <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {needsConfirmText && (
        <div className='px-6 pb-4'>
          <label className='block text-[12px] text-neutral-600 mb-1.5'>
            Type <strong className='font-mono text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded text-[12px]'>{confirmText}</strong> to confirm
          </label>
          <input
            type='text'
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={confirmText}
            autoComplete='off'
            spellCheck={false}
            className='w-full px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-300 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 font-mono'
          />
        </div>
      )}

      {children}

      {/* Footer */}
      <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-100'>
        <button
          onClick={onClose}
          className='px-4 py-2.5 text-[13px] font-semibold text-neutral-700 bg-transparent border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-100'
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={isLoading || !canDelete}
          className='inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold bg-[#EF4444] text-white rounded-lg cursor-pointer hover:bg-[#DC2626] border-none disabled:opacity-50 disabled:cursor-not-allowed'
        >
          <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <polyline points='3 6 5 6 21 6'/>
            <path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'/>
          </svg>
          {isLoading ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  )
}

function SuccessModal ({ title, message, onClose, children }) {
  return (
    <div className='relative z-[60] w-full max-w-[420px] bg-white rounded-2xl shadow-xl overflow-hidden'>
      {/* Icon + Title */}
      <div className='flex flex-col items-center text-center px-6 pt-8 pb-4'>
        <div className='relative w-14 h-14 rounded-full bg-[#DCFCE7] flex items-center justify-center mb-4'>
          <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='#16A34A' strokeWidth='2.2' strokeLinecap='round' strokeLinejoin='round'>
            <polyline points='20 6 9 17 4 12'/>
          </svg>
          {/* Pulse ring */}
          <div className='absolute inset-0 rounded-full border-4 border-[#DCFCE7] scale-125 opacity-50 animate-ping' />
        </div>
        <h2 className='font-display text-[18px] font-bold text-neutral-900 mb-2'>{title || 'Merchant Approved!'}</h2>
        <p className='text-[14px] text-neutral-600 leading-relaxed'>
          {message || <span><strong>Jollibee Food Corp</strong> has been successfully approved and is now active on the platform. The merchant will be notified via email.</span>}
        </p>
      </div>

      {/* Success summary card */}
      <div className='px-6 pb-4'>
        <div className='bg-[#DCFCE7] border border-[#86EFAC] rounded-lg p-3.5 flex items-center gap-3'>
          <div className='w-9 h-9 bg-[#16A34A] rounded-lg flex items-center justify-center flex-shrink-0'>
            <span className='text-[11px] font-bold text-white'>JF</span>
          </div>
          <div className='flex-1'>
            <div className='text-[13px] font-bold text-neutral-900'>Jollibee Food Corp</div>
            <div className='text-[11px] text-neutral-600'>Fast Food · Approved Feb 25, 2026 at 2:45 PM</div>
          </div>
          <div className='flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-[#86EFAC]'>
            <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='#16A34A' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>
            <span className='text-[11px] text-[#16A34A] font-semibold'>Active</span>
          </div>
        </div>
      </div>

      {/* What happens next */}
      <div className='px-6 pb-5'>
        <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 mb-2'>Next Steps</div>
        <div className='flex flex-col gap-1.5'>
          {[
            { done: true, text: 'Merchant notified via email' },
            { done: true, text: 'Merchant portal access enabled' },
            { done: false, text: 'Stores can now be added' },
          ].map((step) => (
            <div key={step.text} className='flex items-center gap-2 text-[12px] text-neutral-600'>
              <div className={`w-[18px] h-[18px] rounded-full flex items-center justify-center flex-shrink-0 ${step.done ? 'bg-[#DCFCE7]' : 'bg-neutral-100'}`}>
                {step.done ? (
                  <svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#16A34A' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>
                ) : (
                  <svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#A3A9A7' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><circle cx='12' cy='12' r='10'/><polyline points='12 6 12 12 16 14'/></svg>
                )}
              </div>
              {step.text}
            </div>
          ))}
        </div>
      </div>

      {children}

      {/* Footer */}
      <div className='flex flex-col gap-2 px-6 py-4 border-t border-neutral-100'>
        <button className='w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold bg-[#4FA968] text-white rounded-lg cursor-pointer hover:bg-[#3F9558] border-none'>
          <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>
          Done
        </button>
        <button
          onClick={onClose}
          className='w-full px-4 py-2 text-[12px] font-medium text-neutral-500 bg-transparent border-none cursor-pointer hover:text-neutral-700'
        >
          View Merchant Profile →
        </button>
      </div>
    </div>
  )
}

function FormModal ({ title, message, onClose, onConfirm, isLoading, confirmLabel, confirmColor = 'brand', children }) {
  const colorMap = {
    brand: { bg: 'bg-brand-600', hover: 'hover:bg-brand-700' },
    amber: { bg: 'bg-[#F59E0B]', hover: 'hover:bg-[#D97706]' },
    red: { bg: 'bg-[#EF4444]', hover: 'hover:bg-[#DC2626]' }
  }
  const colors = colorMap[confirmColor] || colorMap.brand
  return (
    <div className='relative z-[60] w-full max-w-[480px] bg-white rounded-2xl shadow-xl overflow-hidden'>
      <div className='px-6 pt-6 pb-4'>
        <h2 className='font-display text-[18px] font-bold text-neutral-900'>{title || 'Form'}</h2>
      </div>
      <div className='px-6 pb-5'>
        {message}
      </div>
      {children}
      <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-100'>
        <button
          onClick={onClose}
          className='px-4 py-2.5 text-[13px] font-semibold text-neutral-700 bg-transparent border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-100'
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={isLoading}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold ${colors.bg} text-white rounded-lg cursor-pointer ${colors.hover} border-none disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading ? 'Saving...' : (confirmLabel || 'Save')}
        </button>
      </div>
    </div>
  )
}

function ConfirmModal ({ title, message, onClose, onConfirm, isLoading, confirmLabel, confirmColor = 'brand', children }) {
  const colorMap = {
    brand: { bg: 'bg-brand-600', hover: 'hover:bg-brand-700', icon: '#4FA968' },
    amber: { bg: 'bg-[#F59E0B]', hover: 'hover:bg-[#D97706]', icon: '#F59E0B' },
    red: { bg: 'bg-[#EF4444]', hover: 'hover:bg-[#DC2626]', icon: '#EF4444' }
  }
  const colors = colorMap[confirmColor] || colorMap.brand
  return (
    <div className='relative z-[60] w-full max-w-[420px] bg-white rounded-2xl shadow-xl overflow-hidden'>
      <div className='flex flex-col items-center text-center px-6 pt-8 pb-4'>
        <div className='w-14 h-14 rounded-full bg-[#FEF3C7] flex items-center justify-center mb-4'>
          <svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke={colors.icon} strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
            <circle cx='12' cy='12' r='10' />
            <line x1='12' y1='8' x2='12' y2='12' />
            <line x1='12' y1='16' x2='12.01' y2='16' />
          </svg>
        </div>
        <h2 className='font-display text-[18px] font-bold text-neutral-900 mb-2'>{title || 'Confirm Action'}</h2>
        <p className='text-[14px] text-neutral-600 leading-relaxed'>{message}</p>
      </div>
      {children}
      <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-100'>
        <button
          onClick={onClose}
          className='px-4 py-2.5 text-[13px] font-semibold text-neutral-700 bg-transparent border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-100'
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={isLoading}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold ${colors.bg} text-white rounded-lg cursor-pointer ${colors.hover} border-none disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading ? 'Processing...' : (confirmLabel || 'Confirm')}
        </button>
      </div>
    </div>
  )
}

function SuspendModal ({ title, message, onClose, children }) {
  return (
    <div className='relative z-[60] w-full max-w-[420px] bg-white rounded-2xl shadow-xl overflow-hidden'>
      {/* Icon + Title */}
      <div className='flex flex-col items-center text-center px-6 pt-8 pb-4'>
        <div className='w-14 h-14 rounded-full bg-[#FEF3C7] flex items-center justify-center mb-4'>
          <svg width='26' height='26' viewBox='0 0 24 24' fill='none' stroke='#F59E0B' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'/>
            <line x1='12' y1='9' x2='12' y2='13'/>
            <line x1='12' y1='17' x2='12.01' y2='17'/>
          </svg>
        </div>
        <h2 className='font-display text-[18px] font-bold text-neutral-900 mb-2'>{title || 'Suspend Merchant?'}</h2>
        <p className='text-[14px] text-neutral-600 leading-relaxed'>
          {message || <span>This will temporarily disable all stores and active promotions for <strong>Jollibee Food Corp</strong>. The merchant will be notified via email.</span>}
        </p>
      </div>

      {/* Warning pills */}
      <div className='px-6 pb-4'>
        <div className='flex flex-wrap gap-2'>
          {[
            { icon: <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/></svg>, text: '6 Stores' },
            { icon: <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><rect x='2' y='3' width='20' height='14' rx='2'/></svg>, text: '14 Active Ads' },
            { icon: <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'/></svg>, text: '8 Active Coupons' },
          ].map((pill) => (
            <div key={pill.text} className='flex items-center gap-1.5 px-2.5 py-1 bg-[#FEF3C7] border border-[#FDE68A] rounded-full text-[12px] font-semibold text-[#92400E]'>
              {pill.icon}
              {pill.text}
            </div>
          ))}
        </div>
      </div>

      {/* Reason field */}
      <div className='px-6 pb-5'>
        <label className='block text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-1.5'>
          Reason for Suspension <span className='text-red-500'>*</span>
        </label>
        <textarea
          className='w-full h-20 px-3 py-2.5 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 resize-none'
          placeholder='Describe why this merchant is being suspended (will be included in the notification email)...'
        />
      </div>

      {children}

      {/* Footer */}
      <div className='flex items-center justify-end gap-3 px-6 py-4 border-t border-neutral-100'>
        <button
          onClick={onClose}
          className='px-4 py-2.5 text-[13px] font-semibold text-neutral-700 bg-transparent border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-100'
        >
          Cancel
        </button>
        <button className='inline-flex items-center gap-1.5 px-4 py-2.5 text-[13px] font-semibold bg-[#F59E0B] text-white rounded-lg cursor-pointer hover:bg-[#D97706] border-none'>
          <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
            <path d='M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'/>
            <line x1='12' y1='9' x2='12' y2='13'/>
            <line x1='12' y1='17' x2='12.01' y2='17'/>
          </svg>
          Suspend Merchant
        </button>
      </div>
    </div>
  )
}

export default function Modal ({ open, onClose, onConfirm, isLoading, variant = 'delete', title, message, consequences, confirmText, confirmLabel, confirmColor, children }) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          onClose && onClose()
        }
      }
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        document.body.style.overflow = ''
        document.removeEventListener('keydown', handleKeyDown)
      }
    } else {
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose && onClose()
    }
  }

  return (
    <div
      className='fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4'
      onClick={handleBackdropClick}
    >
      {variant === 'delete' && (
        <DeleteModal title={title} message={message} onClose={onClose} onConfirm={onConfirm} isLoading={isLoading} consequences={consequences} confirmText={confirmText}>
          {children}
        </DeleteModal>
      )}
      {variant === 'success' && (
        <SuccessModal title={title} message={message} onClose={onClose}>
          {children}
        </SuccessModal>
      )}
      {variant === 'confirm' && (
        <ConfirmModal title={title} message={message} onClose={onClose} onConfirm={onConfirm} isLoading={isLoading} confirmLabel={confirmLabel} confirmColor={confirmColor}>
          {children}
        </ConfirmModal>
      )}
      {variant === 'form' && (
        <FormModal title={title} message={message} onClose={onClose} onConfirm={onConfirm} isLoading={isLoading} confirmLabel={confirmLabel} confirmColor={confirmColor}>
          {children}
        </FormModal>
      )}
      {variant === 'suspend' && (
        <SuspendModal title={title} message={message} onClose={onClose}>
          {children}
        </SuspendModal>
      )}
    </div>
  )
}
