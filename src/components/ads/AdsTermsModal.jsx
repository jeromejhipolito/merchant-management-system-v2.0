'use client'
import { useEffect, useRef } from 'react'

export default function AdsTermsModal ({ open, onClose }) {
  const backdropRef = useRef(null)

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    function handleKey (e) {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      ref={backdropRef}
      onClick={(e) => { if (e.target === backdropRef.current) onClose() }}
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4'
    >
      <div className='bg-white rounded-xl shadow-xl w-full max-w-[640px] max-h-[80vh] flex flex-col overflow-hidden'>
        <div className='flex items-center justify-between px-6 py-4 border-b border-neutral-200'>
          <h2 className='text-[16px] font-semibold text-neutral-900'>Advertising Terms & Conditions</h2>
          <button type='button' onClick={onClose} className='text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer'>
            <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'>
              <line x1='18' y1='6' x2='6' y2='18' /><line x1='6' y1='6' x2='18' y2='18' />
            </svg>
          </button>
        </div>

        <div className='flex-1 overflow-y-auto px-6 py-5 text-[13px] text-neutral-700 leading-relaxed space-y-4'>
          <p className='text-[11px] text-neutral-400 uppercase tracking-wide font-medium'>Last updated: March 2026</p>

          <section>
            <h3 className='text-[14px] font-semibold text-neutral-800 mb-1'>1. Acceptance of Terms</h3>
            <p>By submitting an advertisement through the B-Ticket Merchant Management System, you agree to be bound by these Advertising Terms and Conditions. If you do not agree, please do not submit your ad.</p>
          </section>

          <section>
            <h3 className='text-[14px] font-semibold text-neutral-800 mb-1'>2. Ad Content Guidelines</h3>
            <p>All advertisements must comply with the following:</p>
            <ul className='list-disc pl-5 mt-1 space-y-1'>
              <li>Content must be truthful, accurate, and not misleading.</li>
              <li>Ads must not contain offensive, discriminatory, or illegal content.</li>
              <li>All creative assets (images, animations) must be owned by or licensed to the advertiser.</li>
              <li>Ads must not infringe on any third-party intellectual property rights.</li>
              <li>Promotional claims must be substantiable and compliant with local advertising regulations.</li>
            </ul>
          </section>

          <section>
            <h3 className='text-[14px] font-semibold text-neutral-800 mb-1'>3. Creative Specifications</h3>
            <p>Uploaded creatives must match the required dimensions for the selected placement type. Creatives that do not meet specifications may be automatically cropped or rejected. Accepted formats include JPG, PNG, and Lottie JSON files, with a maximum file size of 5MB.</p>
          </section>

          <section>
            <h3 className='text-[14px] font-semibold text-neutral-800 mb-1'>4. Campaign Duration & Budget</h3>
            <p>Campaigns run for the specified date range. Budget is charged on a daily basis. B-Ticket reserves the right to pause or stop campaigns that violate these terms. Unused budget from paused campaigns may be refunded at B-Ticket&apos;s discretion.</p>
          </section>

          <section>
            <h3 className='text-[14px] font-semibold text-neutral-800 mb-1'>5. Review & Approval</h3>
            <p>All submitted ads are subject to review and approval by the B-Ticket team. Ads may be rejected if they do not meet content guidelines or creative specifications. B-Ticket reserves the right to remove any published ad at any time without prior notice.</p>
          </section>

          <section>
            <h3 className='text-[14px] font-semibold text-neutral-800 mb-1'>6. Liability</h3>
            <p>The advertiser is solely responsible for the content of their ads. B-Ticket shall not be held liable for any claims, damages, or losses arising from the advertiser&apos;s ad content. The advertiser agrees to indemnify B-Ticket against any third-party claims.</p>
          </section>

          <section>
            <h3 className='text-[14px] font-semibold text-neutral-800 mb-1'>7. Modifications</h3>
            <p>B-Ticket reserves the right to modify these terms at any time. Continued use of the advertising platform after changes constitutes acceptance of the updated terms.</p>
          </section>
        </div>

        <div className='px-6 py-4 border-t border-neutral-200 flex justify-end'>
          <button
            type='button'
            onClick={onClose}
            className='px-5 py-2 bg-brand-500 text-white text-[13px] font-semibold rounded-lg hover:bg-brand-600 transition-colors cursor-pointer'
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  )
}
