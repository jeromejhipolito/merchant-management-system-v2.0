'use client'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select, DateInput, NumberInput, Textarea, InputWithAddon } from '@/components/ui/Input'
import { ToggleRow } from '@/components/ui/Toggle'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import useMutation from '@/hooks/useMutation'
import useList from '@/hooks/useList'
import useToast from '@/hooks/useToast'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'

function generateCode () {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

export default function CreatePromotionPage () {
  const router = useRouter()
  const { mutate: createPromotion, isLoading: isSubmitting } = useMutation('post')
  const { data: merchants } = useList(ENDPOINTS.merchants.list)
  const { data: businessOrgs } = useList(ENDPOINTS.business.list)
  const { data: customerSegments } = useList(ENDPOINTS.customerSegments.list)
  const { toast, showToast, dismissToast } = useToast()
  const [specificHours, setSpecificHours] = useState(false)
  const [weekdaysOnly, setWeekdaysOnly] = useState(false)
  const [weekendsOnly, setWeekendsOnly] = useState(false)
  const [selectedSegmentIds, setSelectedSegmentIds] = useState([])
  const [selectedMerchantIds, setSelectedMerchantIds] = useState([])
  const [businessOrgId, setBusinessOrgId] = useState('')
  const [orgMerchants, setOrgMerchants] = useState([])
  const [loadingMerchants, setLoadingMerchants] = useState(false)
  const [errors, setErrors] = useState({})
  const [bannerFile, setBannerFile] = useState(null)
  const [bannerPreview, setBannerPreview] = useState(null)
  const bannerInputRef = useRef(null)
  const [permitFile, setPermitFile] = useState(null)
  const [permitPreview, setPermitPreview] = useState(null)
  const permitInputRef = useRef(null)

  const [form, setForm] = useState({
    merchant_id: '',
    coupon_code: '',
    name: '',
    description: '',
    terms_and_conditions: '',
    discount_type: 'percentage',
    discount_value: '',
    min_spend: '',
    max_cap_amount: '',
    max_cap_percentage: '',
    usage_limit_per_customer: '',
    number_of_coupons: '',
    coupon_start: '',
    coupon_expiry: ''
  })

  const updateField = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }, [])

  const toggleSegment = useCallback((id) => {
    setSelectedSegmentIds((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }, [])

  const toggleMerchant = useCallback((id) => {
    setSelectedMerchantIds((prev) => prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id])
  }, [])

  const toggleAllMerchants = useCallback(() => {
    setSelectedMerchantIds((prev) =>
      prev.length === orgMerchants.length ? [] : orgMerchants.map((m) => m.id)
    )
  }, [orgMerchants])

  useEffect(() => {
    if (!businessOrgId) {
      setOrgMerchants([])
      setSelectedMerchantIds([])
      return
    }
    setLoadingMerchants(true)
    setSelectedMerchantIds([])
    api.get(ENDPOINTS.business.merchants(businessOrgId))
      .then((res) => setOrgMerchants(res.data?.data || []))
      .catch(() => setOrgMerchants([]))
      .finally(() => setLoadingMerchants(false))
  }, [businessOrgId])

  const selectedBizOrgName = useMemo(() => {
    if (!businessOrgId) return null
    return businessOrgs.find((o) => String(o.id) === String(businessOrgId))?.name
  }, [businessOrgId, businessOrgs])

  const validateImageFile = useCallback((file) => {
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      showToast({ title: 'Invalid file', description: 'Only JPG and PNG files are accepted', variant: 'error' })
      return false
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast({ title: 'File too large', description: 'Maximum file size is 5MB', variant: 'error' })
      return false
    }
    return true
  }, [showToast])

  const handleBannerChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file || !validateImageFile(file)) return
    setBannerFile(file)
    setBannerPreview(URL.createObjectURL(file))
    setErrors((prev) => ({ ...prev, banner: undefined }))
  }, [validateImageFile])

  const handleBannerDrop = useCallback((e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || !validateImageFile(file)) return
    setBannerFile(file)
    setBannerPreview(URL.createObjectURL(file))
    setErrors((prev) => ({ ...prev, banner: undefined }))
  }, [validateImageFile])

  const removeBanner = useCallback(() => {
    setBannerFile(null)
    if (bannerPreview) URL.revokeObjectURL(bannerPreview)
    setBannerPreview(null)
    if (bannerInputRef.current) bannerInputRef.current.value = ''
  }, [bannerPreview])

  const handlePermitChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file || !validateImageFile(file)) return
    setPermitFile(file)
    setPermitPreview(URL.createObjectURL(file))
    setErrors((prev) => ({ ...prev, dti_permit_img: undefined }))
  }, [validateImageFile])

  const handlePermitDrop = useCallback((e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || !validateImageFile(file)) return
    setPermitFile(file)
    setPermitPreview(URL.createObjectURL(file))
    setErrors((prev) => ({ ...prev, dti_permit_img: undefined }))
  }, [validateImageFile])

  const removePermit = useCallback(() => {
    setPermitFile(null)
    if (permitPreview) URL.revokeObjectURL(permitPreview)
    setPermitPreview(null)
    if (permitInputRef.current) permitInputRef.current.value = ''
  }, [permitPreview])

  const buildPayload = useCallback((asDraft) => {
    const days = []
    if (weekdaysOnly) days.push('monday', 'tuesday', 'wednesday', 'thursday', 'friday')
    else if (weekendsOnly) days.push('saturday', 'sunday')
    else days.push('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')

    const fields = {
      merchant_id: form.merchant_id ? Number(form.merchant_id) : undefined,
      name: form.name,
      coupon_code: form.coupon_code || undefined,
      description: form.description || undefined,
      discount_type: form.discount_type,
      discount_value: form.discount_value ? Number(form.discount_value) : undefined,
      coupon_start: form.coupon_start || undefined,
      coupon_expiry: form.coupon_expiry || undefined,
      number_of_coupons: form.number_of_coupons ? Number(form.number_of_coupons) : 1,
      is_lto: false,
      is_customized: !!form.coupon_code,
      is_set_min_spend: !!form.min_spend,
      min_spend: form.min_spend ? Number(form.min_spend) : undefined,
      is_set_max_cap: !!(form.max_cap_amount || form.max_cap_percentage),
      max_cap_amount: form.max_cap_amount ? Number(form.max_cap_amount) : undefined,
      max_cap_percentage: form.max_cap_percentage ? Number(form.max_cap_percentage) : undefined,
      is_vat_inclusive: true,
      is_stackability: false,
      promotion_applicable_days: days.map((d) => ({ day: d, start_time: '00:00', end_time: '23:59' })),
      business_organization_id: businessOrgId ? Number(businessOrgId) : undefined,
      applicable_merchant_ids: selectedMerchantIds.length > 0 ? selectedMerchantIds : undefined,
      customer_segment_ids: selectedSegmentIds.length > 0 ? selectedSegmentIds : undefined
    }

    if (!bannerFile && !permitFile) return fields

    const fd = new FormData()
    Object.entries(fields).forEach(([key, val]) => {
      if (val === undefined) return
      if (key === 'promotion_applicable_days') {
        val.forEach((item, i) => {
          fd.append(`promotion_applicable_days[${i}][day]`, item.day)
          fd.append(`promotion_applicable_days[${i}][start_time]`, item.start_time)
          fd.append(`promotion_applicable_days[${i}][end_time]`, item.end_time)
        })
      } else if (key === 'applicable_merchant_ids' || key === 'customer_segment_ids') {
        val.forEach((id, i) => fd.append(`${key}[${i}]`, String(id)))
      } else if (typeof val === 'boolean') {
        fd.append(key, val ? '1' : '0')
      } else {
        fd.append(key, String(val))
      }
    })
    if (bannerFile) fd.append('banner', bannerFile)
    if (permitFile) fd.append('dti_permit_img', permitFile)
    return fd
  }, [form, weekdaysOnly, weekendsOnly, bannerFile, permitFile, businessOrgId, selectedMerchantIds, selectedSegmentIds])

  const handleSubmit = useCallback(async (asDraft = false) => {
    setErrors({})
    try {
      const url = asDraft ? ENDPOINTS.promotions.draft : ENDPOINTS.promotions.store
      const payload = buildPayload(asDraft)
      await createPromotion(url, payload)
      showToast({ title: asDraft ? 'Draft saved' : 'Coupon created', description: `${form.name || form.coupon_code || 'Coupon'} has been ${asDraft ? 'saved as draft' : 'created successfully'}` })
      setTimeout(() => router.push('/coupons'), 1000)
    } catch (err) {
      const serverErrors = err?.response?.data?.errors
      if (serverErrors) {
        setErrors(serverErrors)
        const firstError = Object.values(serverErrors).flat()[0]
        showToast({ title: 'Validation error', description: firstError, variant: 'error' })
      } else {
        showToast({ title: 'Error', description: err?.response?.data?.message || 'Failed to create coupon', variant: 'error' })
      }
    }
  }, [buildPayload, createPromotion, form, router, showToast])

  const previewDiscount = form.discount_type === 'percentage'
    ? `${form.discount_value || '0'}%`
    : form.discount_type === 'fixed_amount'
      ? `₱${form.discount_value || '0'}`
      : '—'

  return (
    <AppLayout breadcrumbs={['Management', 'Coupons', 'Create Promotion']}>
      <div className='pb-4'>
        <button onClick={() => router.push('/coupons')} className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 bg-transparent border-none cursor-pointer p-0'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Coupons
        </button>

        <div className='mb-6'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Create New Coupon</h1>
          <p className='text-[14px] text-neutral-500'>Set up a promotional coupon for merchants</p>
        </div>

        <div className='grid grid-cols-[1fr_340px] gap-6 items-start max-[1200px]:grid-cols-1'>
          <div className='flex flex-col gap-5'>
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'/><line x1='7' y1='7' x2='7.01' y2='7'/></svg>}
              title='Basic Information'
            >
              <FormRow cols={1}>
                <FormField label='Merchant' required error={errors.merchant_id?.[0]}>
                  <Select value={form.merchant_id} onChange={(e) => updateField('merchant_id', e.target.value)} options={[
                    { value: '', label: 'Select a merchant' },
                    ...merchants.map((m) => ({ value: String(m.id), label: m.name || m.code || `Merchant #${m.id}` }))
                  ]} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Coupon Code' required helper='Customers will enter this code at checkout.' error={errors.coupon_code?.[0]}>
                  <div className='flex items-center gap-2'>
                    <TextInput placeholder='e.g., SUMMER25' className='font-mono uppercase' value={form.coupon_code} onChange={(e) => updateField('coupon_code', e.target.value.toUpperCase())} />
                    <button type='button' onClick={() => updateField('coupon_code', generateCode())} className='flex items-center gap-1.5 text-[12px] font-semibold text-brand-600 whitespace-nowrap hover:text-brand-700 bg-transparent border-none cursor-pointer'>
                      <svg width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='23 4 23 10 17 10'/><path d='M20.49 15a9 9 0 11-2.12-9.36L23 10'/></svg>
                      Auto-generate
                    </button>
                  </div>
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Title' required helper='Display name shown to customers.' error={errors.name?.[0]}>
                  <TextInput placeholder='e.g., Summer Sale 25% Off' value={form.name} onChange={(e) => updateField('name', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Description'>
                  <Textarea placeholder='Describe the promotion...' value={form.description} onChange={(e) => updateField('description', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Featured Image / Banner' error={errors.banner?.[0]}>
                  {bannerPreview
                    ? (
                      <div className='relative rounded-lg overflow-hidden border border-neutral-200'>
                        <img src={bannerPreview} alt='Banner preview' className='w-full h-[160px] object-cover' />
                        <button type='button' onClick={removeBanner} className='absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 border-none cursor-pointer'>
                          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                        </button>
                        <div className='absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/50 text-white text-[11px]'>
                          {bannerFile?.name}
                        </div>
                      </div>
                      )
                    : (
                      <div onClick={() => bannerInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={handleBannerDrop} className='border-2 border-dashed border-neutral-300 rounded-lg min-h-[120px] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200 p-5 hover:border-brand-500 hover:bg-brand-50/30'>
                        <input ref={bannerInputRef} type='file' accept='image/jpeg,image/png,image/jpg' className='hidden' onChange={handleBannerChange} />
                        <div className='text-neutral-400'>
                          <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
                            <polyline points='16 16 12 12 8 16' />
                            <line x1='12' y1='12' x2='12' y2='21' />
                            <path d='M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3' />
                          </svg>
                        </div>
                        <div className='text-[13px] text-neutral-500 text-center'>
                          Drop image here or <span className='text-brand-600 font-semibold'>browse files</span>
                        </div>
                        <div className='text-[11px] text-neutral-400 text-center'>JPG, PNG — Max 5MB</div>
                      </div>
                      )}
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='DTI Permit' error={errors.dti_permit_img?.[0]}>
                  {permitPreview
                    ? (
                      <div className='relative rounded-lg overflow-hidden border border-neutral-200'>
                        <img src={permitPreview} alt='DTI Permit preview' className='w-full h-[160px] object-cover' />
                        <button type='button' onClick={removePermit} className='absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 border-none cursor-pointer'>
                          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                        </button>
                        <div className='absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/50 text-white text-[11px]'>
                          {permitFile?.name}
                        </div>
                      </div>
                      )
                    : (
                      <div onClick={() => permitInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={handlePermitDrop} className='border-2 border-dashed border-neutral-300 rounded-lg min-h-[120px] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200 p-5 hover:border-brand-500 hover:bg-brand-50/30'>
                        <input ref={permitInputRef} type='file' accept='image/jpeg,image/png,image/jpg' className='hidden' onChange={handlePermitChange} />
                        <div className='text-neutral-400'>
                          <svg width='28' height='28' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5'>
                            <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
                            <polyline points='14 2 14 8 20 8' />
                            <line x1='16' y1='13' x2='8' y2='13' />
                            <line x1='16' y1='17' x2='8' y2='17' />
                          </svg>
                        </div>
                        <div className='text-[13px] text-neutral-500 text-center'>
                          Upload DTI permit or <span className='text-brand-600 font-semibold'>browse files</span>
                        </div>
                        <div className='text-[11px] text-neutral-400 text-center'>JPG, PNG — Max 5MB</div>
                      </div>
                      )}
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Terms & Conditions'>
                  <Textarea placeholder='Enter terms and conditions...' rows={3} value={form.terms_and_conditions} onChange={(e) => updateField('terms_and_conditions', e.target.value)} />
                </FormField>
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='19' y1='5' x2='5' y2='19'/><circle cx='6.5' cy='6.5' r='2.5'/><circle cx='17.5' cy='17.5' r='2.5'/></svg>}
              title='Discount Configuration'
            >
              <FormRow cols={1}>
                <FormField label='Discount Type' required error={errors.discount_type?.[0]}>
                  <Select value={form.discount_type} onChange={(e) => updateField('discount_type', e.target.value)} options={[
                    { value: 'percentage', label: 'Percentage Discount' },
                    { value: 'fixed_amount', label: 'Fixed Amount' },
                    { value: 'buy_x_get_y', label: 'Buy One Get One' },
                    { value: 'freebies', label: 'Freebie' },
                  ]} />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Discount Value' required error={errors.discount_value?.[0]}>
                  <InputWithAddon addon={form.discount_type === 'percentage' ? '%' : '₱'} type='number' placeholder='0' value={form.discount_value} onChange={(e) => updateField('discount_value', e.target.value)} />
                </FormField>
                <FormField label='Minimum Purchase' helper='Min. purchase required (0 = no minimum).'>
                  <InputWithAddon addon='₱' type='number' placeholder='0.00' value={form.min_spend} onChange={(e) => updateField('min_spend', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Maximum Discount Cap'>
                  <InputWithAddon addon='₱' type='number' placeholder='No limit' value={form.max_cap_amount} onChange={(e) => updateField('max_cap_amount', e.target.value)} />
                </FormField>
                <FormField label='Number of Coupons' required helper='Total number of coupons to generate.' error={errors.number_of_coupons?.[0]}>
                  <NumberInput placeholder='1' value={form.number_of_coupons} onChange={(e) => updateField('number_of_coupons', e.target.value)} />
                </FormField>
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='4' width='18' height='18' rx='2' ry='2'/><line x1='16' y1='2' x2='16' y2='6'/><line x1='8' y1='2' x2='8' y2='6'/><line x1='3' y1='10' x2='21' y2='10'/></svg>}
              title='Validity Period'
            >
              <FormRow cols={2}>
                <FormField label='Start Date' required error={errors.coupon_start?.[0]}>
                  <DateInput value={form.coupon_start} onChange={(e) => updateField('coupon_start', e.target.value)} />
                </FormField>
                <FormField label='End Date' required error={errors.coupon_expiry?.[0]}>
                  <DateInput value={form.coupon_expiry} onChange={(e) => updateField('coupon_expiry', e.target.value)} />
                </FormField>
              </FormRow>
              <div className='mt-3'>
                <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-3'>Time Restrictions</div>
                <ToggleRow label='Specific Hours Only' subtitle='Restrict usage to certain hours of the day' enabled={specificHours} onToggle={() => setSpecificHours(!specificHours)} />
                <ToggleRow label='Weekdays Only' subtitle='Valid Monday to Friday only' enabled={weekdaysOnly} onToggle={() => { setWeekdaysOnly(!weekdaysOnly); setWeekendsOnly(false) }} />
                <ToggleRow label='Weekends Only' subtitle='Valid Saturday and Sunday only' enabled={weekendsOnly} onToggle={() => { setWeekendsOnly(!weekendsOnly); setWeekdaysOnly(false) }} />
              </div>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><circle cx='12' cy='12' r='10'/><circle cx='12' cy='12' r='6'/><circle cx='12' cy='12' r='2'/></svg>}
              title='Targeting'
            >
              <FormRow cols={1}>
                <FormField label='Business Organization' helper='Select a business organization to filter applicable merchants.'>
                  <Select
                    value={businessOrgId}
                    onChange={(e) => setBusinessOrgId(e.target.value)}
                    options={[
                      { value: '', label: 'All Organizations' },
                      ...businessOrgs.map((org) => ({ value: String(org.id), label: org.name }))
                    ]}
                  />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Applicable Merchants' helper={businessOrgId ? `${selectedMerchantIds.length} of ${orgMerchants.length} merchants selected` : 'Select a business organization first.'}>
                  {!businessOrgId
                    ? (
                      <div className='h-9 flex items-center px-3 bg-neutral-50 border border-neutral-200 rounded-lg text-[13px] text-neutral-400'>
                        Select a business organization to see merchants
                      </div>
                      )
                    : loadingMerchants
                      ? (
                        <div className='h-9 flex items-center px-3 bg-neutral-50 border border-neutral-200 rounded-lg text-[13px] text-neutral-400'>
                          Loading merchants...
                        </div>
                        )
                      : orgMerchants.length === 0
                        ? (
                          <div className='h-9 flex items-center px-3 bg-neutral-50 border border-neutral-200 rounded-lg text-[13px] text-neutral-400'>
                            No merchants found for this organization
                          </div>
                          )
                        : (
                          <div className='border border-neutral-200 rounded-lg bg-white max-h-[200px] overflow-y-auto'>
                            <label className='flex items-center gap-2.5 px-3 py-2 cursor-pointer border-b border-neutral-100 hover:bg-neutral-50'>
                              <div
                                className={`w-4 h-4 rounded border-[1.5px] flex items-center justify-center transition-all ${selectedMerchantIds.length === orgMerchants.length ? 'bg-[#4FA968] border-[#4FA968]' : 'border-neutral-300 bg-white hover:border-[#4FA968]'}`}
                                onClick={(e) => { e.preventDefault(); toggleAllMerchants() }}
                              >
                                {selectedMerchantIds.length === orgMerchants.length && <svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>}
                              </div>
                              <span className='text-[13px] font-semibold text-neutral-700'>Select All Merchants</span>
                              <span className='ml-auto text-[11px] text-neutral-400'>{orgMerchants.length} total</span>
                            </label>
                            {orgMerchants.map((m) => (
                              <label key={m.id} className='flex items-center gap-2.5 px-3 py-2 cursor-pointer hover:bg-neutral-50'>
                                <div
                                  className={`w-4 h-4 rounded border-[1.5px] flex items-center justify-center transition-all ${selectedMerchantIds.includes(m.id) ? 'bg-[#4FA968] border-[#4FA968]' : 'border-neutral-300 bg-white hover:border-[#4FA968]'}`}
                                  onClick={(e) => { e.preventDefault(); toggleMerchant(m.id) }}
                                >
                                  {selectedMerchantIds.includes(m.id) && <svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>}
                                </div>
                                <span className='text-[13px] text-neutral-700'>{m.name}</span>
                              </label>
                            ))}
                          </div>
                          )}
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Customer Segments' helper='Select which customer segments can use this coupon.'>
                  <div className='flex flex-wrap gap-3 mt-1'>
                    {customerSegments.map((seg) => (
                      <label key={seg.id} className='flex items-center gap-2 cursor-pointer'>
                        <div
                          className={`w-4 h-4 rounded border-[1.5px] flex items-center justify-center transition-all ${selectedSegmentIds.includes(seg.id) ? 'bg-[#4FA968] border-[#4FA968]' : 'border-neutral-300 bg-white hover:border-[#4FA968]'}`}
                          onClick={(e) => { e.preventDefault(); toggleSegment(seg.id) }}
                        >
                          {selectedSegmentIds.includes(seg.id) && <svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>}
                        </div>
                        <span className='text-[13px] text-neutral-700'>{seg.name}</span>
                        {seg.user_count > 0 && <span className='text-[11px] text-neutral-400'>({seg.user_count.toLocaleString()})</span>}
                      </label>
                    ))}
                  </div>
                </FormField>
              </FormRow>
            </FormCard>
          </div>

          <div className='flex flex-col gap-5'>
            <div className='bg-white border border-neutral-200 rounded-xl p-5 shadow-sm sticky top-6'>
              <div className='text-[13px] font-semibold text-neutral-700 mb-3'>Coupon Preview</div>

              <div className='relative rounded-xl mb-4 overflow-hidden' style={bannerPreview ? {} : { background: 'linear-gradient(to bottom right, #195C4E, #4FA968)' }}>
                {bannerPreview
                  ? <img src={bannerPreview} alt='Featured Image' className='absolute inset-0 w-full h-full object-cover' />
                  : (
                    <>
                      <div className='absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -mr-8 -mt-8' />
                      <div className='absolute bottom-0 right-4 w-12 h-12 rounded-full bg-white/10 -mb-4' />
                    </>
                    )}
                {bannerPreview && <div className='absolute inset-0 bg-black/50' />}
                <div className='relative z-10 p-5'>
                  <div className='text-[10px] font-semibold text-white/60 uppercase tracking-widest mb-0.5'>Coupon Code</div>
                  <div className='font-mono text-[22px] font-bold text-white tracking-[3px] mb-2'>{form.coupon_code || '—'}</div>
                  <div className='text-[14px] font-semibold text-white'>{form.name || 'New Coupon'}</div>
                  <div className='mt-3 flex items-center gap-2'>
                    <span className='px-2 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-semibold'>{previewDiscount} OFF</span>
                  </div>
                </div>
              </div>

              <div className='space-y-2 text-[12px]'>
                {[
                  { label: 'Type', value: form.discount_type ? form.discount_type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '—' },
                  { label: 'Discount', value: previewDiscount },
                  { label: 'Valid', value: form.coupon_start && form.coupon_expiry ? `${form.coupon_start} – ${form.coupon_expiry}` : '—' },
                  { label: 'Coupons', value: form.number_of_coupons || 'Not set' },
                  { label: 'Organization', value: selectedBizOrgName || 'All' },
                  { label: 'Merchants', value: selectedMerchantIds.length > 0 ? `${selectedMerchantIds.length} selected` : 'All' },
                  { label: 'Segments', value: selectedSegmentIds.length > 0 ? `${selectedSegmentIds.length} selected` : 'All' },
                ].map((item) => (
                  <div key={item.label} className='flex justify-between'>
                    <span className='text-neutral-500'>{item.label}</span>
                    <span className='font-semibold text-neutral-700'>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className='flex items-center justify-between mt-8 pt-6 border-t border-neutral-200'>
          <Button variant='outline' onClick={() => router.push('/coupons')}>Cancel</Button>
          <div className='flex items-center gap-3'>
            <Button variant='outline' loading={isSubmitting} onClick={() => handleSubmit(true)}>Save as Draft</Button>
            <Button variant='action' loading={isSubmitting} onClick={() => handleSubmit(false)} icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>}>
              Create Coupon
            </Button>
          </div>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
