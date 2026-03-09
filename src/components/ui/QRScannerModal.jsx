'use client'

import { useState, useCallback } from 'react'
import { Scanner } from '@yudiel/react-qr-scanner'
import GenericModal from './GenericModal'
import Button from './Button'
import Input from './Input'
import StatusBadge from './StatusBadge'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const STATES = {
  SCANNING: 'scanning',
  FOUND: 'found',
  REDEEMING: 'redeeming',
  SUCCESS: 'success',
  ERROR: 'error'
}

export default function QRScannerModal ({ open, onClose, onRedeem }) {
  const [state, setState] = useState(STATES.SCANNING)
  const [manualCode, setManualCode] = useState('')
  const [coupon, setCoupon] = useState(null)
  const [error, setError] = useState('')

  function resetState () {
    setState(STATES.SCANNING)
    setManualCode('')
    setCoupon(null)
    setError('')
  }

  function handleClose () {
    resetState()
    onClose?.()
  }

  const lookupCoupon = useCallback(async (code) => {
    if (!code) return
    setError('')
    try {
      const res = await api.get(ENDPOINTS.promotions.detail(code))
      setCoupon(res.data)
      setState(STATES.FOUND)
    } catch (err) {
      setError(err.message || 'Coupon not found')
      setState(STATES.ERROR)
    }
  }, [])

  function handleScan (result) {
    if (result?.[0]?.rawValue && state === STATES.SCANNING) {
      lookupCoupon(result[0].rawValue)
    }
  }

  function handleManualSearch () {
    if (manualCode.trim()) {
      lookupCoupon(manualCode.trim())
    }
  }

  async function handleRedeem () {
    if (!coupon) return
    setState(STATES.REDEEMING)
    try {
      await api.post(ENDPOINTS.promotions.redeemCoupon(coupon.id || coupon.uuid))
      setState(STATES.SUCCESS)
      onRedeem?.(coupon)
    } catch (err) {
      setError(err.message || 'Failed to redeem coupon')
      setState(STATES.ERROR)
    }
  }

  const footer = state === STATES.FOUND ? (
    <>
      <Button variant='outline' onClick={resetState}>Scan Another</Button>
      <Button onClick={handleRedeem}>Redeem Coupon</Button>
    </>
  ) : state === STATES.SUCCESS ? (
    <Button onClick={handleClose}>Done</Button>
  ) : state === STATES.ERROR ? (
    <>
      <Button variant='outline' onClick={handleClose}>Cancel</Button>
      <Button onClick={resetState}>Try Again</Button>
    </>
  ) : null

  return (
    <GenericModal
      open={open}
      onClose={handleClose}
      title='Scan QR Code'
      description='Scan a coupon QR code or enter the code manually'
      size='sm'
      footer={footer}
    >
      <div className='space-y-4'>
        {(state === STATES.SCANNING || state === STATES.REDEEMING) && (
          <>
            <div className='relative w-full aspect-square max-w-[268px] mx-auto rounded-xl overflow-hidden bg-neutral-900'>
              <Scanner
                onScan={handleScan}
                allowMultiple={false}
                scanDelay={500}
                styles={{
                  container: { width: '100%', height: '100%' },
                  video: { width: '100%', height: '100%', objectFit: 'cover' }
                }}
              />
              <div className='absolute inset-0 pointer-events-none'>
                <div className='absolute top-4 left-4 w-8 h-8 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl-lg' />
                <div className='absolute top-4 right-4 w-8 h-8 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr-lg' />
                <div className='absolute bottom-4 left-4 w-8 h-8 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl-lg' />
                <div className='absolute bottom-4 right-4 w-8 h-8 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br-lg' />
                <div className='absolute left-4 right-4 top-1/2 h-0.5 bg-emerald-400/60 animate-pulse' />
              </div>
              {state === STATES.REDEEMING && (
                <div className='absolute inset-0 bg-black/60 flex items-center justify-center'>
                  <div className='text-white text-[13px] font-semibold'>Redeeming...</div>
                </div>
              )}
            </div>

            <div className='flex items-center gap-2'>
              <div className='flex-1 h-px bg-neutral-200' />
              <span className='text-[11px] text-neutral-400 font-semibold uppercase'>or enter code</span>
              <div className='flex-1 h-px bg-neutral-200' />
            </div>

            <div className='flex gap-2'>
              <div className='flex-1'>
                <Input
                  placeholder='Enter coupon code'
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
                />
              </div>
              <Button variant='outline' onClick={handleManualSearch} disabled={!manualCode.trim()}>
                Search
              </Button>
            </div>
          </>
        )}

        {state === STATES.FOUND && coupon && (
          <div className='bg-neutral-50 rounded-xl p-4 space-y-3'>
            <div className='flex items-center justify-between'>
              <div className='text-[11px] font-semibold text-neutral-400 uppercase tracking-wide'>Coupon Found</div>
              <StatusBadge status={coupon.status || 'active'} />
            </div>
            <div>
              <div className='font-mono text-[14px] font-bold text-neutral-900 bg-white px-2 py-1 rounded border border-neutral-200 inline-block'>
                {coupon.coupon_code || coupon.code || manualCode}
              </div>
            </div>
            {(coupon.title || coupon.name) && (
              <div className='text-[13px] font-semibold text-neutral-800'>{coupon.title || coupon.name}</div>
            )}
            <div className='grid grid-cols-2 gap-2 text-[12px]'>
              {coupon.discount && (
                <div>
                  <span className='text-neutral-500'>Discount: </span>
                  <span className='font-semibold text-brand-600'>{coupon.discount}</span>
                </div>
              )}
              {coupon.merchant_name && (
                <div>
                  <span className='text-neutral-500'>Merchant: </span>
                  <span className='font-semibold text-neutral-800'>{coupon.merchant_name}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {state === STATES.SUCCESS && (
          <div className='text-center py-4'>
            <div className='w-14 h-14 rounded-full bg-success-light flex items-center justify-center mx-auto mb-3'>
              <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round' className='text-success'>
                <polyline points='20 6 9 17 4 12' />
              </svg>
            </div>
            <div className='text-[16px] font-bold text-neutral-900 mb-1'>Coupon Redeemed</div>
            <div className='text-[13px] text-neutral-500'>
              {coupon?.coupon_code || coupon?.code || 'Coupon'} has been successfully redeemed.
            </div>
          </div>
        )}

        {state === STATES.ERROR && error && (
          <div className='bg-error-light border border-error/20 rounded-xl px-4 py-3 text-[13px] text-error'>
            {error}
          </div>
        )}
      </div>
    </GenericModal>
  )
}
