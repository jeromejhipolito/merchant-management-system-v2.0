'use client'

import { useState, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, NumberInput, DateInput, Textarea, Select, InputWithAddon, TimeInput } from '@/components/ui/Input'
import { ToggleRow } from '@/components/ui/Toggle'
import Checkbox from '@/components/ui/Checkbox'
import ChipsInput from '@/components/ui/ChipsInput'
import Button from '@/components/ui/Button'
import CouponPreview from '@/components/ui/CouponPreview'
import SummaryCard from '@/components/ui/SummaryCard'
import Toast from '@/components/ui/Toast'
import useMutation from '@/hooks/useMutation'
import useList from '@/hooks/useList'
import useToast from '@/hooks/useToast'
import { ENDPOINTS } from '@/lib/endpoints'

const ALL_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
const WEEKENDS = ['saturday', 'sunday']
const DAY_LABELS = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' }

function buildDefaultSchedule () {
  return Object.fromEntries(ALL_DAYS.map((d) => [d, [{ start_time: '08:00', end_time: '22:00' }]]))
}

const DISCOUNT_TYPE_LABELS = {
  percentage: 'Percentage',
  fixed_amount: 'Fixed Amount',
  buy_x_get_y: 'Buy One Get One',
  freebies: 'Freebie'
}

function formatPreviewDate (dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function generateCode () {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

export default function CreateCouponPage () {
  const router = useRouter()
  const hasAccess = usePermissionGuard('coupon.create')

  const { mutate: createCoupon, isLoading: isSubmitting } = useMutation('post')
  const { data: businessOrgs } = useList(ENDPOINTS.business.list)
  const orgLogoUrl = businessOrgs?.[0]?.logo_url || null
  const { toast, showToast, dismissToast } = useToast()
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)

  const [form, setForm] = useState({
    couponCode: '',
    title: '',
    description: '',
    remarks: '',
    discountType: 'percentage',
    discountValue: '',
    minPurchase: '',
    maxCap: '',
    maxCapPercentage: '',
    numberOfCoupons: '',
    startDate: '',
    endDate: '',
    isVatInclusive: true,
    isStackability: false,
    isLto: false
  })

  const [additionalDetails, setAdditionalDetails] = useState([''])
  const [daySchedule, setDaySchedule] = useState(buildDefaultSchedule)
  const [specificHours, setSpecificHours] = useState(false)
  const [weekdaysOnly, setWeekdaysOnly] = useState(false)
  const [weekendsOnly, setWeekendsOnly] = useState(false)
  const [merchants, setMerchants] = useState([])
  const [stores, setStores] = useState([])
  const [segments, setSegments] = useState({ all: true, new: false, premium: false, returning: false })

  const updateField = useCallback((field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }, [])

  const addDetail = useCallback(() => {
    if (additionalDetails.length < 10) {
      setAdditionalDetails(prev => [...prev, ''])
    }
  }, [additionalDetails.length])

  const updateDetail = useCallback((index, value) => {
    const trimmed = value.length > 500 ? value.substring(0, 500) : value
    setAdditionalDetails(prev => {
      const updated = [...prev]
      updated[index] = trimmed
      return updated
    })
  }, [])

  const removeDetail = useCallback((index) => {
    if (additionalDetails.length > 1) {
      setAdditionalDetails(prev => prev.filter((_, i) => i !== index))
    }
  }, [additionalDetails.length])

  const updateTimeSlot = useCallback((day, slotIndex, field, value) => {
    setDaySchedule(prev => ({
      ...prev,
      [day]: prev[day].map((slot, i) => i === slotIndex ? { ...slot, [field]: value } : slot)
    }))
  }, [])

  const addTimeSlot = useCallback((day) => {
    setDaySchedule(prev => ({
      ...prev,
      [day]: [...prev[day], { start_time: '08:00', end_time: '22:00' }]
    }))
  }, [])

  const removeTimeSlot = useCallback((day, slotIndex) => {
    setDaySchedule(prev => ({
      ...prev,
      [day]: prev[day].length > 1 ? prev[day].filter((_, i) => i !== slotIndex) : prev[day]
    }))
  }, [])

  function removeMerchant (i) {
    setMerchants(prev => prev.filter((_, idx) => idx !== i))
  }

  function removeStore (i) {
    setStores(prev => prev.filter((_, idx) => idx !== i))
  }

  function toggleSegment (key) {
    setSegments(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const activeDays = useMemo(() => {
    if (weekdaysOnly) return WEEKDAYS
    if (weekendsOnly) return WEEKENDS
    return ALL_DAYS
  }, [weekdaysOnly, weekendsOnly])

  const previewApplicableDays = useMemo(() => {
    if (weekdaysOnly) return WEEKDAYS
    if (weekendsOnly) return WEEKENDS
    return []
  }, [weekdaysOnly, weekendsOnly])

  const summaryRows = useMemo(() => {
    const rows = []
    if (form.discountType === 'buy_x_get_y') {
      rows.push({ label: 'Discount', value: 'BOGO', highlight: true })
    } else if (form.discountValue) {
      const prefix = form.discountType === 'fixed_amount' ? '₱' : ''
      const suffix = form.discountType === 'percentage' ? '% OFF' : ' OFF'
      rows.push({ label: 'Discount', value: `${prefix}${form.discountValue}${suffix}`, highlight: true })
    } else {
      rows.push({ label: 'Discount', value: '—', highlight: true })
    }
    rows.push({ label: 'Type', value: DISCOUNT_TYPE_LABELS[form.discountType] || '—' })
    if (form.startDate && form.endDate) {
      const start = new Date(form.startDate)
      const end = new Date(form.endDate)
      const days = Math.max(0, Math.ceil((end - start) / (1000 * 60 * 60 * 24)))
      rows.push({ label: 'Validity', value: `${days} days` })
    } else {
      rows.push({ label: 'Validity', value: '—' })
    }
    rows.push({ label: 'Start Date', value: formatPreviewDate(form.startDate) || '—' })
    rows.push({ label: 'End Date', value: formatPreviewDate(form.endDate) || '—' })
    rows.push({ label: 'Coupons', value: form.numberOfCoupons || 'Unlimited' })
    return rows
  }, [form.discountType, form.discountValue, form.startDate, form.endDate, form.numberOfCoupons])

  const validate = useCallback(() => {
    const e = {}
    if (!form.title?.trim()) e.title = ['The title field is required.']
    if (!form.discountType) e.discountType = ['The discount type field is required.']
    if ((form.discountType === 'percentage' || form.discountType === 'fixed_amount') && !form.discountValue) {
      e.discountValue = ['The discount value field is required.']
    }
    if (form.discountType === 'percentage' && Number(form.discountValue) > 100) {
      e.discountValue = ['Percentage discount cannot exceed 100%.']
    }
    if (!form.startDate) e.startDate = ['The start date field is required.']
    if (!form.endDate) e.endDate = ['The end date field is required.']
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      e.endDate = ['The end date must be after the start date.']
    }
    return e
  }, [form])

  const handleSubmit = useCallback(async () => {
    setErrors({})
    setFormError(null)
    const clientErrors = validate()
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors)
      setFormError('Please fix the highlighted fields below.')
      const firstError = Object.values(clientErrors).flat()[0]
      showToast({ title: 'Validation error', description: firstError, variant: 'error' })
      return
    }

    let currentActiveDays
    if (weekdaysOnly) currentActiveDays = WEEKDAYS
    else if (weekendsOnly) currentActiveDays = WEEKENDS
    else currentActiveDays = ALL_DAYS

    const promotionDays = []
    currentActiveDays.forEach((day) => {
      if (specificHours) {
        const slots = daySchedule[day] || []
        slots.forEach((slot) => {
          promotionDays.push({ day, start_time: slot.start_time, end_time: slot.end_time })
        })
      } else {
        promotionDays.push({ day, start_time: '00:00', end_time: '23:59' })
      }
    })

    const filteredDetails = additionalDetails.filter((d) => d && d.trim().length > 0).map((d) => d.trim())

    try {
      await createCoupon(ENDPOINTS.promotions.store, {
        name: form.title,
        coupon_code: form.couponCode || undefined,
        description: form.description || undefined,
        remarks: form.remarks || undefined,
        discount_type: form.discountType,
        discount_value: form.discountValue ? Number(form.discountValue) : undefined,
        coupon_start: form.startDate || undefined,
        coupon_expiry: form.endDate || undefined,
        number_of_coupons: form.numberOfCoupons ? Number(form.numberOfCoupons) : 1,
        is_lto: form.isLto,
        is_customized: !!form.couponCode,
        is_set_min_spend: !!form.minPurchase,
        min_spend: form.minPurchase ? Number(form.minPurchase) : undefined,
        is_set_max_cap: !!(form.maxCap || form.maxCapPercentage),
        max_cap_amount: (form.maxCap || form.maxCapPercentage) ? (form.maxCap ? Number(form.maxCap) : 0) : undefined,
        max_cap_percentage: (form.maxCap || form.maxCapPercentage) ? (form.maxCapPercentage ? Number(form.maxCapPercentage) : 0) : undefined,
        is_vat_inclusive: form.isVatInclusive,
        is_stackability: form.isStackability,
        promotion_applicable_days: promotionDays,
        additional_details: filteredDetails.length > 0 ? filteredDetails : undefined
      })
      showToast({ title: 'Coupon created', description: `${form.title || form.couponCode} has been created successfully` })
      setTimeout(() => router.push('/coupons'), 1000)
    } catch (err) {
      const serverErrors = err?.errors || err?.response?.data?.errors
      if (serverErrors) {
        setErrors(serverErrors)
        setFormError('Please fix the highlighted fields below.')
        const firstError = Object.values(serverErrors).flat()[0]
        showToast({ title: 'Validation error', description: firstError, variant: 'error' })
      } else {
        const msg = err?.message || err?.response?.data?.message || 'Failed to create coupon'
        setFormError(msg.replace(/[A-Z]:\\[^\s]+/g, '[server]').replace(/\/[a-z]+\/[^\s]+\.(php|json)/gi, '[server]'))
        showToast({ title: 'Error', description: msg.replace(/[A-Z]:\\[^\s]+/g, '[server]').replace(/\/[a-z]+\/[^\s]+\.(php|json)/gi, '[server]'), variant: 'error' })
      }
    }
  }, [form, createCoupon, router, showToast, validate, weekdaysOnly, weekendsOnly, specificHours, daySchedule, additionalDetails])

  if (!hasAccess) return null

  return (
    <AppLayout breadcrumbs={['Management', 'Coupons', 'Create Coupon']}>
      <div className='pb-4'>
        <button onClick={() => router.push('/coupons')} className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 bg-transparent border-none cursor-pointer p-0'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Coupons
        </button>

        <div className='mb-6'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Create New Coupon</h1>
          <p className='text-[14px] text-neutral-500'>Set up a promotional coupon for merchants</p>
        </div>

        <div className='grid grid-cols-[794fr_567fr] gap-[25px] items-start max-[1200px]:grid-cols-1'>
          <div>
          {formError && (
            <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2' role='alert'>
              <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' className='text-red-500 flex-shrink-0 mt-0.5'><circle cx='12' cy='12' r='10'/><line x1='15' y1='9' x2='9' y2='15'/><line x1='9' y1='9' x2='15' y2='15'/></svg>
              <span className='text-[13px] text-red-700'>{formError}</span>
            </div>
          )}

          <div className='flex flex-col gap-5'>
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'/><line x1='7' y1='7' x2='7.01' y2='7'/></svg>}
              title='Basic Information'
            >
              <FormRow cols={1}>
                <FormField label='Coupon Code' required error={errors.couponCode?.[0]}>
                  <TextInput placeholder='e.g., SUMMER25' className='font-mono uppercase' value={form.couponCode} onChange={(e) => updateField('couponCode', e.target.value.toUpperCase())} />
                  <button
                    type='button'
                    onClick={() => updateField('couponCode', generateCode())}
                    className='text-[11px] text-action font-semibold cursor-pointer mt-1 inline-flex items-center gap-1 hover:text-action-hover bg-transparent border-none p-0'
                  >
                    <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='23 4 23 10 17 10' /><path d='M20.49 15a9 9 0 1 1-2.12-9.36L23 10' /></svg>
                    Auto-generate code
                  </button>
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Title' required error={errors.title?.[0]}>
                  <TextInput placeholder='e.g., Summer Sale 25% Off' value={form.title} onChange={(e) => updateField('title', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Description' helper='Auto-generated from discount type and value.'>
                  <Textarea placeholder='Describe the promotion...' value={form.description} readOnly className='!bg-neutral-50 !text-neutral-500 !cursor-not-allowed' />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Remarks' helper='General notes or comments about this promotion.'>
                  <Textarea placeholder='Enter remarks...' rows={2} value={form.remarks} onChange={(e) => updateField('remarks', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Additional Details' helper='Specific rules or conditions. One per field, max 10.' error={errors.additionalDetails?.[0]}>
                  <div className='flex flex-col gap-2'>
                    {additionalDetails.map((detail, index) => (
                      <div key={index} className='flex items-center gap-2'>
                        <TextInput
                          placeholder='Enter additional detail...'
                          value={detail}
                          onChange={(e) => updateDetail(index, e.target.value)}
                        />
                        {additionalDetails.length > 1 && (
                          <button type='button' onClick={() => removeDetail(index)} className='w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-md text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors bg-transparent border-none cursor-pointer'>
                            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                          </button>
                        )}
                      </div>
                    ))}
                    {additionalDetails.length < 10
                      ? (
                        <button type='button' onClick={addDetail} className='flex items-center gap-1.5 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0 mt-1'>
                          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                          Add detail
                        </button>
                        )
                      : (
                        <div className='text-[11px] text-neutral-400 mt-1'>Maximum 10 details</div>
                        )}
                  </div>
                </FormField>
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='19' y1='5' x2='5' y2='19'/><circle cx='6.5' cy='6.5' r='2.5'/><circle cx='17.5' cy='17.5' r='2.5'/></svg>}
              title='Discount Configuration'
            >
              <FormRow cols={1}>
                <FormField label='Discount Type' required error={errors.discountType?.[0]}>
                  <Select value={form.discountType} onChange={(e) => updateField('discountType', e.target.value)} options={[
                    { value: 'percentage', label: 'Percentage Discount' },
                    { value: 'fixed_amount', label: 'Fixed Amount' },
                    { value: 'buy_x_get_y', label: 'Buy One Get One' },
                    { value: 'freebies', label: 'Freebie' },
                  ]} />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Discount Value' required error={errors.discountValue?.[0]}>
                  <InputWithAddon addon={form.discountType === 'percentage' ? '%' : '₱'} type='number' placeholder='0' value={form.discountValue} onChange={(e) => updateField('discountValue', e.target.value)} />
                </FormField>
                <FormField label='Minimum Purchase'>
                  <InputWithAddon addon='₱' type='number' placeholder='0.00' value={form.minPurchase} onChange={(e) => updateField('minPurchase', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Max Cap Amount' helper='Maximum discount amount in pesos.'>
                  <InputWithAddon addon='₱' type='number' placeholder='No limit' value={form.maxCap} onChange={(e) => updateField('maxCap', e.target.value)} />
                </FormField>
                <FormField label='Max Cap Percentage' helper='Maximum discount percentage (0-100).'>
                  <InputWithAddon addon='%' addonPosition='right' type='number' placeholder='No limit' min='0' max='100' value={form.maxCapPercentage} onChange={(e) => updateField('maxCapPercentage', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Number of Coupons' required error={errors.numberOfCoupons?.[0]}>
                  <NumberInput placeholder='1' value={form.numberOfCoupons} onChange={(e) => updateField('numberOfCoupons', e.target.value)} />
                </FormField>
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='4' width='18' height='18' rx='2' ry='2'/><line x1='16' y1='2' x2='16' y2='6'/><line x1='8' y1='2' x2='8' y2='6'/><line x1='3' y1='10' x2='21' y2='10'/></svg>}
              title='Validity Period'
            >
              <FormRow cols={2}>
                <FormField label='Start Date' required error={errors.startDate?.[0]}>
                  <DateInput value={form.startDate} onChange={(e) => updateField('startDate', e.target.value)} />
                </FormField>
                <FormField label='End Date' required error={errors.endDate?.[0]}>
                  <DateInput value={form.endDate} onChange={(e) => updateField('endDate', e.target.value)} />
                </FormField>
              </FormRow>
              <div className='mt-3'>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-3'>Day Restrictions</div>
                <ToggleRow label='Weekdays Only' subtitle='Valid Monday to Friday only' enabled={weekdaysOnly} onToggle={() => { setWeekdaysOnly(!weekdaysOnly); setWeekendsOnly(false) }} />
                <ToggleRow label='Weekends Only' subtitle='Valid Saturday and Sunday only' enabled={weekendsOnly} onToggle={() => { setWeekendsOnly(!weekendsOnly); setWeekdaysOnly(false) }} />
              </div>
              <div className='mt-3'>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-3'>Time Restrictions</div>
                <ToggleRow label='Specific Hours Only' subtitle='Restrict usage to certain hours of the day' enabled={specificHours} onToggle={() => setSpecificHours(!specificHours)} />
                {specificHours && (
                  <div className='mt-3 border border-neutral-200 rounded-lg bg-neutral-50/50 p-4'>
                    <div className='text-[12px] text-neutral-500 mb-3'>Set available hours per day. Add multiple time slots for split schedules.</div>
                    <div className='flex flex-col gap-3'>
                      {activeDays.map((day) => (
                        <div key={day} className='flex flex-col gap-1.5'>
                          <div className='text-[12px] font-semibold text-neutral-700'>{DAY_LABELS[day]}</div>
                          {(daySchedule[day] || []).map((slot, slotIdx) => (
                            <div key={slotIdx} className='flex items-center gap-2 ml-2'>
                              <TimeInput
                                value={slot.start_time}
                                onChange={(e) => updateTimeSlot(day, slotIdx, 'start_time', e.target.value)}
                                className='w-[130px]'
                              />
                              <span className='text-[12px] text-neutral-400'>to</span>
                              <TimeInput
                                value={slot.end_time}
                                onChange={(e) => updateTimeSlot(day, slotIdx, 'end_time', e.target.value)}
                                className='w-[130px]'
                              />
                              {daySchedule[day].length > 1 && (
                                <button type='button' onClick={() => removeTimeSlot(day, slotIdx)} className='w-7 h-7 flex items-center justify-center rounded text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors bg-transparent border-none cursor-pointer'>
                                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                                </button>
                              )}
                            </div>
                          ))}
                          <button type='button' onClick={() => addTimeSlot(day)} className='flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer ml-2 p-0'>
                            <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                            Add slot
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><circle cx='12' cy='12' r='10'/><circle cx='12' cy='12' r='6'/><circle cx='12' cy='12' r='2'/></svg>}
              title='Targeting'
            >
              <FormRow cols={1}>
                <FormField label='Applicable Merchants' helper='Leave blank to apply to all merchants.'>
                  <ChipsInput
                    chips={merchants}
                    onRemove={removeMerchant}
                    placeholder='Search merchants...'
                  />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Applicable Stores' helper='Filtered by selected merchants above.'>
                  <ChipsInput
                    chips={stores}
                    onRemove={removeStore}
                    placeholder='Search stores from selected merchants...'
                  />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Customer Segments'>
                  <div className='flex flex-wrap gap-3 gap-x-5 mt-1'>
                    <Checkbox label='All Customers' checked={segments.all} onChange={() => toggleSegment('all')} />
                    <Checkbox label='New Users' checked={segments.new} onChange={() => toggleSegment('new')} />
                    <Checkbox label='Premium' checked={segments.premium} onChange={() => toggleSegment('premium')} />
                    <Checkbox label='Returning' checked={segments.returning} onChange={() => toggleSegment('returning')} />
                  </div>
                </FormField>
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><circle cx='12' cy='12' r='10'/><path d='M12 6v6l4 2'/></svg>}
              title='Settings'
            >
              <ToggleRow label='VAT Inclusive' subtitle='Include VAT in the discount calculation' enabled={form.isVatInclusive} onToggle={() => updateField('isVatInclusive', !form.isVatInclusive)} />
              <ToggleRow label='Stackable' subtitle='Allow stacking with other promotions' enabled={form.isStackability} onToggle={() => updateField('isStackability', !form.isStackability)} />
              <ToggleRow label='Limited Time Offer' subtitle='Mark as a limited time promotion' enabled={form.isLto} onToggle={() => updateField('isLto', !form.isLto)} />
            </FormCard>
          </div>
          </div>

          {/* RIGHT COLUMN — Preview (sticky) */}
          <div className='flex flex-col gap-5 sticky top-6'>
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/><circle cx='12' cy='12' r='3'/></svg>}
              title='Coupon Preview'
            >
              <CouponPreview
                storeName={merchants[0] || 'Your Store'}
                couponName={form.title || 'Coupon Title'}
                couponCode={form.couponCode}
                description={form.description}
                discountType={form.discountType}
                discountValue={form.discountValue}
                startDate={form.startDate}
                endDate={form.endDate}
                couponsLeft={form.numberOfCoupons}
                minSpend={form.minPurchase}
                maxCap={form.maxCap}
                additionalDetails={additionalDetails.filter(d => d && d.trim().length > 0)}
                applicableDays={previewApplicableDays}
                logoSrc={orgLogoUrl}
              />
              <div className='mt-3 text-[11px] text-neutral-400 text-center'>
                Preview updates as you fill in the form
              </div>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='8' y1='6' x2='21' y2='6'/><line x1='8' y1='12' x2='21' y2='12'/><line x1='8' y1='18' x2='21' y2='18'/><line x1='3' y1='6' x2='3.01' y2='6'/><line x1='3' y1='12' x2='3.01' y2='12'/><line x1='3' y1='18' x2='3.01' y2='18'/></svg>}
              title='Coupon Summary'
            >
              <SummaryCard rows={summaryRows} />
            </FormCard>
          </div>
        </div>
      </div>

      {/* Form Footer */}
      <div className='bg-surface-base border-t border-neutral-200 py-4 px-8 flex items-center justify-end gap-2.5 sticky bottom-0 z-40 shadow-[0_-4px_12px_rgba(25,92,78,0.06)]'>
        <Button variant='ghost' onClick={() => router.push('/coupons')}>Cancel</Button>
        <Button variant='action' loading={isSubmitting} onClick={handleSubmit} icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>}>
          Create &amp; Activate
        </Button>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
