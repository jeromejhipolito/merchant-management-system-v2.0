'use client'

import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select, DateInput, NumberInput, Textarea, InputWithAddon, TimeInput } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import CouponPreview from '@/components/ui/CouponPreview'
import ImageCropper from '@/components/ui/ImageCropper'
import Toast from '@/components/ui/Toast'
import { useState, useCallback, useRef, useEffect } from 'react'
import api from '@/lib/api'
import useDetail from '@/hooks/useDetail'
import useMutation from '@/hooks/useMutation'
import useList from '@/hooks/useList'
import useToast from '@/hooks/useToast'
import { ENDPOINTS } from '@/lib/endpoints'
import PageSkeleton from '@/components/ui/PageSkeleton'
import PaginatedCheckList from '@/components/ui/PaginatedCheckList'
import SearchableSelect from '@/components/ui/SearchableSelect'

const ALL_DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const DAY_LABELS = { monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu', friday: 'Fri', saturday: 'Sat', sunday: 'Sun' }
const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
const WEEKENDS = ['saturday', 'sunday']

export default function EditPromotionPage () {
  const { id } = useParams()
  const router = useRouter()
  const { data: coupon, isLoading: isLoadingDetail } = useDetail((id) => `${ENDPOINTS.promotions.detail(id)}?include=applicableMerchants,promotionProperties`, id)
  const { mutate: updatePromotion, isLoading: isSubmitting } = useMutation('put')
  const { toast, showToast, dismissToast } = useToast()
  const [errors, setErrors] = useState({})
  const [initialized, setInitialized] = useState(false)

  const [isLto, setIsLto] = useState(false)
  const [isStackable, setIsStackable] = useState(false)
  const [stackablePromoCode, setStackablePromoCode] = useState('')
  const { data: existingPromos } = useList(ENDPOINTS.promotions.dropdown, { enabled: isStackable })

  const [form, setForm] = useState({
    coupon_code: '',
    name: '',
    description: '',
    additional_details: [''],
    discount_type: 'percentage',
    discount_value: '',
    min_spend: '',
    max_cap_amount: '',
    max_cap_percentage: '',
    number_of_coupons: '',
    coupon_start: '',
    coupon_expiry: ''
  })

  const [daySchedule, setDaySchedule] = useState(
    ALL_DAYS.reduce((acc, day) => ({ ...acc, [day]: { enabled: true, slots: [{ start: '00:00', end: '23:59' }] } }), {})
  )

  const [bogoItems, setBogoItems] = useState([
    { service_id: '', quantity: '1', type: 'bogo_type_x' },
    { service_id: '', quantity: '1', type: 'bogo_type_y' }
  ])
  const [freebieServiceIds, setFreebieServiceIds] = useState([])
  const [availableServices, setAvailableServices] = useState([])
  const [loadingServices, setLoadingServices] = useState(false)

  const [selectedBizOrgId, setSelectedBizOrgId] = useState('')
  const [selectedBizOrgName, setSelectedBizOrgName] = useState('')
  const [orgMerchants, setOrgMerchants] = useState([])
  const [loadingMerchants, setLoadingMerchants] = useState(false)
  const [selectedStoreIds, setSelectedStoreIds] = useState([])

  const toggleStore = useCallback((storeId) => {
    setSelectedStoreIds((prev) => prev.includes(storeId) ? prev.filter((s) => s !== storeId) : [...prev, storeId])
  }, [])

  const [showDtiPermit, setShowDtiPermit] = useState(false)
  const [bannerFile, setBannerFile] = useState(null)
  const [bannerPreview, setBannerPreview] = useState(null)
  const [existingBannerUrl, setExistingBannerUrl] = useState(null)
  const bannerInputRef = useRef(null)
  const [cropSrc, setCropSrc] = useState(null)
  const [cropFileName, setCropFileName] = useState('')
  const [permitFile, setPermitFile] = useState(null)
  const [permitPreview, setPermitPreview] = useState(null)
  const [existingPermitUrl, setExistingPermitUrl] = useState(null)
  const permitInputRef = useRef(null)

  useEffect(() => {
    if (!coupon || initialized) return

    setForm({
      coupon_code: coupon.coupon_code || '',
      name: coupon.name || '',
      description: coupon.description || '',
      additional_details: Array.isArray(coupon.additional_details) && coupon.additional_details.length > 0
        ? coupon.additional_details
        : [''],
      discount_type: coupon.discount_type || 'percentage',
      discount_value: coupon.discount_value != null ? String(coupon.discount_value) : '',
      min_spend: coupon.min_spend != null ? String(coupon.min_spend) : '',
      max_cap_amount: coupon.max_cap_amount != null ? String(coupon.max_cap_amount) : '',
      max_cap_percentage: coupon.max_cap_percentage != null ? String(coupon.max_cap_percentage) : '',
      number_of_coupons: coupon.number_of_coupons != null ? String(coupon.number_of_coupons) : '',
      coupon_start: coupon.coupon_start ? coupon.coupon_start.split(' ')[0] : '',
      coupon_expiry: coupon.coupon_expiry ? coupon.coupon_expiry.split(' ')[0] : ''
    })

    setIsLto(!!coupon.is_lto)
    setIsStackable(!!coupon.is_stackability)
    setStackablePromoCode(coupon.stackable_promo_code || '')

    const days = coupon.applicableDays || coupon.applicable_days || []
    if (days.length > 0) {
      const schedule = ALL_DAYS.reduce((acc, day) => {
        const dayEntries = days.filter((d) => d.day === day)
        if (dayEntries.length > 0) {
          acc[day] = {
            enabled: true,
            slots: dayEntries.map((d) => ({
              start: d.start_time || '00:00',
              end: d.end_time || '23:59'
            }))
          }
        } else {
          acc[day] = { enabled: false, slots: [{ start: '00:00', end: '23:59' }] }
        }
        return acc
      }, {})
      setDaySchedule(schedule)
    }

    const props = coupon.promotionProperties || coupon.promotion_properties || []
    if (props.length > 0) {
      const bogoEntries = props.filter((p) => p.type === 'bogo_type_x' || p.type === 'bogo_type_y')
      if (bogoEntries.length > 0) {
        setBogoItems(bogoEntries.map((p) => ({
          service_id: String(p.service_id || ''),
          quantity: String(p.quantity || '1'),
          type: p.type
        })))
      }
      const freebies = props.filter((p) => !p.type || (p.type !== 'bogo_type_x' && p.type !== 'bogo_type_y'))
      if (freebies.length > 0 && coupon.discount_type === 'freebies') {
        setFreebieServiceIds(freebies.map((p) => p.service_id))
      }
    }

    const bannerUrl = coupon.banner_url || coupon.meta?.media?.banner || null
    if (bannerUrl) {
      setExistingBannerUrl(bannerUrl)
      setBannerPreview(bannerUrl)
    }

    const permitUrl = coupon.dti_permit_url || coupon.meta?.media?.dti_permits || null
    if (permitUrl) {
      setExistingPermitUrl(permitUrl)
      setPermitPreview(permitUrl)
      setShowDtiPermit(true)
    }

    const existingMerchants = coupon.applicableMerchants || []
    if (existingMerchants.length > 0) {
      setSelectedStoreIds(existingMerchants.map((m) => m.id))
    }

    setInitialized(true)
  }, [coupon, initialized])

  useEffect(() => {
    if (!initialized || !coupon || selectedBizOrgId) return
    const existingMerchants = coupon.applicableMerchants || []
    if (existingMerchants.length === 0) return
    const orgId = existingMerchants[0]?.business_organization_id
    const orgName = existingMerchants[0]?.business_organization_name
    if (!orgId) return
    if (orgName && orgName !== '-') setSelectedBizOrgName(orgName)
    let cancelled = false
    api.get(ENDPOINTS.business.list, { params: { 'filter[q]': orgName && orgName !== '-' ? orgName : undefined, 'page[size]': 50 } })
      .then((res) => {
        if (cancelled) return
        const raw = Array.isArray(res.data) ? res.data : res.data?.data || []
        const orgs = raw.map((o) => o.attributes ? { id: o.id, ...o.attributes } : o)
        const match = orgs.find((o) => String(o.id) === String(orgId))
        if (match) {
          setSelectedBizOrgId(match.uuid || String(match.id))
        }
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [initialized, coupon, selectedBizOrgId])

  useEffect(() => {
    if (!selectedBizOrgId) {
      setOrgMerchants([])
      return
    }
    let cancelled = false
    setLoadingMerchants(true)
    api.get(ENDPOINTS.business.merchants(selectedBizOrgId))
      .then((res) => {
        if (!cancelled) {
          const raw = Array.isArray(res.data) ? res.data : res.data?.data || []
          const all = raw.map((m) => m.attributes ? { id: m.id, ...m.attributes } : m)
          setOrgMerchants(all)
        }
      })
      .catch(() => { if (!cancelled) setOrgMerchants([]) })
      .finally(() => { if (!cancelled) setLoadingMerchants(false) })
    return () => { cancelled = true }
  }, [selectedBizOrgId])

  const updateField = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }, [])

  const updateBogoItem = useCallback((idx, field, value) => {
    setBogoItems((prev) => {
      const items = [...prev]
      items[idx] = { ...items[idx], [field]: value }
      return items
    })
  }, [])

  const addBogoItem = useCallback((type) => {
    setBogoItems((prev) => [...prev, { service_id: '', quantity: '1', type }])
  }, [])

  const removeBogoItem = useCallback((idx) => {
    setBogoItems((prev) => prev.filter((_, i) => i !== idx))
  }, [])

  const toggleFreebieService = useCallback((svcId) => {
    setFreebieServiceIds((prev) => prev.includes(svcId) ? prev.filter((s) => s !== svcId) : [...prev, svcId])
  }, [])

  const toggleDay = useCallback((day) => {
    setDaySchedule((prev) => ({ ...prev, [day]: { ...prev[day], enabled: !prev[day].enabled } }))
  }, [])

  const slotsOverlap = useCallback((slots) => {
    const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        const a = { s: toMin(slots[i].start), e: toMin(slots[i].end) }
        const b = { s: toMin(slots[j].start), e: toMin(slots[j].end) }
        if (a.s < b.e && b.s < a.e) return [i, j]
      }
    }
    return null
  }, [])

  const updateSlotTime = useCallback((day, slotIdx, field, value) => {
    setDaySchedule((prev) => {
      const slots = [...prev[day].slots]
      slots[slotIdx] = { ...slots[slotIdx], [field]: value }
      return { ...prev, [day]: { ...prev[day], slots } }
    })
  }, [])

  const addSlot = useCallback((day) => {
    setDaySchedule((prev) => ({
      ...prev, [day]: { ...prev[day], slots: [...prev[day].slots, { start: '09:00', end: '17:00' }] }
    }))
  }, [])

  const removeSlot = useCallback((day, slotIdx) => {
    setDaySchedule((prev) => ({
      ...prev, [day]: { ...prev[day], slots: prev[day].slots.filter((_, i) => i !== slotIdx) }
    }))
  }, [])

  const setDayGroup = useCallback((group) => {
    setDaySchedule((prev) => {
      const next = { ...prev }
      ALL_DAYS.forEach((day) => {
        const enable = group === 'all' || (group === 'weekdays' && WEEKDAYS.includes(day)) || (group === 'weekends' && WEEKENDS.includes(day))
        next[day] = { ...prev[day], enabled: enable }
      })
      return next
    })
  }, [])

  const applyToAllDays = useCallback((sourceDay) => {
    setDaySchedule((prev) => {
      const sourceSlots = prev[sourceDay].slots.map((s) => ({ ...s }))
      const next = { ...prev }
      ALL_DAYS.forEach((day) => {
        if (next[day].enabled) next[day] = { ...next[day], slots: sourceSlots.map((s) => ({ ...s })) }
      })
      return next
    })
  }, [])

  useEffect(() => {
    const needsServices = form.discount_type === 'buy_x_get_y' || form.discount_type === 'freebies'
    const firstMerchant = (coupon?.applicableMerchants || [])[0]
    if (!needsServices || !firstMerchant?.uuid) {
      setAvailableServices([])
      return
    }
    let cancelled = false
    setLoadingServices(true)
    api.get(ENDPOINTS.merchants.servicesGroups(firstMerchant.uuid), { params: { include: 'properties' } })
      .then((res) => {
        if (!cancelled) {
          const included = res.data?.included ?? []
          const services = included
            .filter((item) => item.type === 'properties' && item.attributes?.status === 'active')
            .map((item) => ({ id: item.attributes.id, name: item.attributes.name, group: (res.data?.data ?? [])[0]?.attributes?.name || '' }))
          setAvailableServices(services)
        }
      })
      .catch(() => { if (!cancelled) setAvailableServices([]) })
      .finally(() => { if (!cancelled) setLoadingServices(false) })
    return () => { cancelled = true }
  }, [form.discount_type, coupon])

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
    setCropSrc(URL.createObjectURL(file))
    setCropFileName(file.name)
    if (bannerInputRef.current) bannerInputRef.current.value = ''
  }, [validateImageFile])

  const handleBannerDrop = useCallback((e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || !validateImageFile(file)) return
    setCropSrc(URL.createObjectURL(file))
    setCropFileName(file.name)
  }, [validateImageFile])

  const handleCropDone = useCallback((croppedFile, previewUrl) => {
    setBannerFile(croppedFile)
    setBannerPreview(previewUrl)
    setExistingBannerUrl(null)
    if (cropSrc) URL.revokeObjectURL(cropSrc)
    setCropSrc(null)
    setErrors((prev) => ({ ...prev, banner: undefined }))
  }, [cropSrc])

  const handleCropCancel = useCallback(() => {
    if (cropSrc) URL.revokeObjectURL(cropSrc)
    setCropSrc(null)
  }, [cropSrc])

  const removeBanner = useCallback(() => {
    setBannerFile(null)
    setExistingBannerUrl(null)
    if (bannerPreview && !bannerPreview.startsWith('http')) URL.revokeObjectURL(bannerPreview)
    setBannerPreview(null)
    if (bannerInputRef.current) bannerInputRef.current.value = ''
  }, [bannerPreview])

  const handlePermitChange = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file || !validateImageFile(file)) return
    setPermitFile(file)
    setPermitPreview(URL.createObjectURL(file))
    setExistingPermitUrl(null)
    setErrors((prev) => ({ ...prev, dti_permit_img: undefined }))
  }, [validateImageFile])

  const handlePermitDrop = useCallback((e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || !validateImageFile(file)) return
    setPermitFile(file)
    setPermitPreview(URL.createObjectURL(file))
    setExistingPermitUrl(null)
    setErrors((prev) => ({ ...prev, dti_permit_img: undefined }))
  }, [validateImageFile])

  const removePermit = useCallback(() => {
    setPermitFile(null)
    setExistingPermitUrl(null)
    if (permitPreview && !permitPreview.startsWith('http')) URL.revokeObjectURL(permitPreview)
    setPermitPreview(null)
    if (permitInputRef.current) permitInputRef.current.value = ''
  }, [permitPreview])

  const buildPayload = useCallback(() => {
    const applicableDays = ALL_DAYS
      .filter((d) => daySchedule[d].enabled)
      .flatMap((d) => daySchedule[d].slots.map((slot) => ({ day: d, start_time: slot.start, end_time: slot.end })))

    const isValueType = form.discount_type === 'percentage' || form.discount_type === 'fixed_amount'
    const isBogo = form.discount_type === 'buy_x_get_y'
    const isFreebie = form.discount_type === 'freebies'

    let promotionServicesList
    if (isBogo) {
      promotionServicesList = bogoItems
        .filter((item) => item.service_id)
        .map((item) => ({ service_id: Number(item.service_id), quantity: Number(item.quantity) || 1, type: item.type }))
    } else if (isFreebie) {
      promotionServicesList = freebieServiceIds.length > 0 ? freebieServiceIds : undefined
    }

    const fields = {
      merchant_ids: selectedStoreIds.length > 0 ? selectedStoreIds : undefined,
      name: form.name,
      coupon_code: form.coupon_code || undefined,
      description: form.description || undefined,
      discount_type: form.discount_type,
      discount_value: isValueType && form.discount_value ? Number(form.discount_value) : undefined,
      coupon_start: form.coupon_start || undefined,
      coupon_expiry: form.coupon_expiry || undefined,
      number_of_coupons: form.number_of_coupons ? Number(form.number_of_coupons) : 1,
      is_lto: isLto,
      is_customized: !!form.coupon_code,
      is_set_min_spend: isValueType && !!form.min_spend,
      min_spend: isValueType && form.min_spend ? Number(form.min_spend) : undefined,
      is_set_max_cap: form.discount_type === 'percentage' && !!(form.max_cap_amount || form.max_cap_percentage),
      max_cap_amount: form.discount_type === 'percentage' && form.max_cap_amount ? Number(form.max_cap_amount) : undefined,
      max_cap_percentage: form.discount_type === 'percentage' && form.max_cap_percentage ? Number(form.max_cap_percentage) : undefined,
      is_vat_inclusive: true,
      is_stackability: isStackable,
      stackable_promo_code: isStackable && stackablePromoCode ? stackablePromoCode : undefined,
      promotion_applicable_days: applicableDays,
      promotion_services_list: promotionServicesList,
      additional_details: form.additional_details.filter((d) => d.trim() !== '').length > 0
        ? form.additional_details.filter((d) => d.trim() !== '')
        : undefined
    }

    if (!bannerFile && !permitFile) return fields

    const fd = new FormData()
    fd.append('_method', 'PUT')
    Object.entries(fields).forEach(([key, val]) => {
      if (val === undefined) return
      if (key === 'merchant_ids') {
        val.forEach((id, i) => fd.append(`merchant_ids[${i}]`, String(id)))
      } else if (key === 'promotion_applicable_days') {
        val.forEach((item, i) => {
          fd.append(`promotion_applicable_days[${i}][day]`, item.day)
          fd.append(`promotion_applicable_days[${i}][start_time]`, item.start_time)
          fd.append(`promotion_applicable_days[${i}][end_time]`, item.end_time)
        })
      } else if (key === 'promotion_services_list') {
        if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'object') {
          val.forEach((item, i) => {
            fd.append(`promotion_services_list[${i}][service_id]`, String(item.service_id))
            fd.append(`promotion_services_list[${i}][quantity]`, String(item.quantity))
            fd.append(`promotion_services_list[${i}][type]`, item.type)
          })
        } else {
          val.forEach((svcId, i) => fd.append(`promotion_services_list[${i}]`, String(svcId)))
        }
      } else if (key === 'additional_details') {
        val.forEach((item, i) => fd.append(`additional_details[${i}]`, item))
      } else if (typeof val === 'boolean') {
        fd.append(key, val ? '1' : '0')
      } else {
        fd.append(key, String(val))
      }
    })
    if (bannerFile) fd.append('banner', bannerFile)
    if (permitFile) fd.append('dti_permit_img', permitFile)
    return fd
  }, [form, daySchedule, bannerFile, permitFile, bogoItems, freebieServiceIds, isLto, isStackable, stackablePromoCode])

  const validate = useCallback(() => {
    const e = {}
    if (!form.name?.trim()) e.name = ['The title field is required.']
    if (!form.discount_type) e.discount_type = ['The discount type field is required.']
    if ((form.discount_type === 'percentage' || form.discount_type === 'fixed_amount') && !form.discount_value) {
      e.discount_value = ['The discount value field is required.']
    }
    if (form.discount_type === 'percentage' && Number(form.discount_value) > 100) {
      e.discount_value = ['Percentage discount cannot exceed 100%.']
    }
    if (!form.coupon_start) e.coupon_start = ['The start date field is required.']
    if (!form.coupon_expiry) e.coupon_expiry = ['The end date field is required.']
    if (form.coupon_start && form.coupon_expiry && form.coupon_expiry < form.coupon_start) {
      e.coupon_expiry = ['The end date must be after the start date.']
    }
    if (!form.number_of_coupons) e.number_of_coupons = ['The number of coupons field is required.']
    return e
  }, [form])

  const handleSubmit = useCallback(async () => {
    setErrors({})
    const clientErrors = validate()
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors)
      const firstError = Object.values(clientErrors).flat()[0]
      showToast({ title: 'Validation error', description: firstError, variant: 'error' })
      return
    }
    const hasOverlap = ALL_DAYS.some((day) => daySchedule[day].enabled && slotsOverlap(daySchedule[day].slots))
    if (hasOverlap) {
      showToast({ title: 'Schedule error', description: 'Some days have overlapping time slots. Please fix them before submitting.', variant: 'error' })
      return
    }
    try {
      const payload = buildPayload()
      if (payload instanceof FormData) {
        await api.post(ENDPOINTS.promotions.update(id), payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        await updatePromotion(ENDPOINTS.promotions.update(id), payload)
      }
      showToast({ title: 'Coupon updated', description: `${form.name || form.coupon_code} has been updated successfully` })
      setTimeout(() => router.push(`/coupons/${id}`), 1000)
    } catch (err) {
      const serverErrors = err?.errors || err?.response?.data?.errors
      if (serverErrors) {
        setErrors(serverErrors)
        const firstError = Object.values(serverErrors).flat()[0]
        showToast({ title: 'Validation error', description: firstError, variant: 'error' })
      } else {
        showToast({ title: 'Error', description: err?.message || err?.response?.data?.message || 'Failed to update coupon', variant: 'error' })
      }
    }
  }, [buildPayload, daySchedule, form, id, router, showToast, slotsOverlap, updatePromotion, validate])

  const hasDiscount = form.discount_value && Number(form.discount_value) > 0
  const previewDiscount = form.discount_type === 'buy_x_get_y'
    ? 'BOGO'
    : form.discount_type === 'freebies'
      ? 'FREE'
      : hasDiscount
        ? (form.discount_type === 'percentage' ? `${form.discount_value}%` : `₱${form.discount_value}`)
        : null

  if (isLoadingDetail) {
    return (
      <AppLayout breadcrumbs={['Management', 'Coupons', 'Edit']}>
        <PageSkeleton />
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Management', 'Coupons', 'Edit Coupon']}>
      <div className='pb-4'>
        <button onClick={() => router.push(`/coupons/${id}`)} className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 bg-transparent border-none cursor-pointer p-0'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Coupon Detail
        </button>

        <div className='mb-6'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Edit Coupon</h1>
          <p className='text-[14px] text-neutral-500'>Update coupon details for {form.coupon_code || coupon?.coupon_code}</p>
        </div>

        <div className='grid grid-cols-[1fr_380px] gap-6 items-start max-[1280px]:grid-cols-1'>
          <div className='flex flex-col gap-5'>
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'/><line x1='7' y1='7' x2='7.01' y2='7'/></svg>}
              title='Basic Information'
            >
              <FormRow cols={1}>
                <FormField label='Coupon Code' required helper='Customers will enter this code at checkout.' error={errors.coupon_code?.[0]}>
                  <TextInput placeholder='e.g., SUMMER25' className='font-mono uppercase' value={form.coupon_code} onChange={(e) => updateField('coupon_code', e.target.value.toUpperCase())} />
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
              <div className='flex items-center justify-between py-2'>
                <div>
                  <div className='text-[13px] font-medium text-neutral-700'>DTI Permit</div>
                  <div className='text-[11px] text-neutral-400'>Upload a DTI permit for this promotion</div>
                </div>
                <button
                  type='button'
                  onClick={() => { setShowDtiPermit(!showDtiPermit); if (showDtiPermit) removePermit() }}
                  className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer border-none ${showDtiPermit ? 'bg-brand-600' : 'bg-neutral-300'}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm ${showDtiPermit ? 'translate-x-4' : ''}`} />
                </button>
              </div>
              {showDtiPermit && (
                <FormRow cols={1}>
                  <FormField error={errors.dti_permit_img?.[0]}>
                    {permitPreview
                      ? (
                        <div className='relative rounded-lg overflow-hidden border border-neutral-200'>
                          <img src={permitPreview} alt='DTI Permit preview' className='w-full h-[160px] object-cover' />
                          <button type='button' onClick={removePermit} className='absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 border-none cursor-pointer'>
                            <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                          </button>
                          {(permitFile?.name || existingPermitUrl) && (
                            <div className='absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/50 text-white text-[11px]'>
                              {permitFile?.name || 'Current permit'}
                            </div>
                          )}
                        </div>
                        )
                      : (
                        <div onClick={() => permitInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={handlePermitDrop} className='border-2 border-dashed border-neutral-300 rounded-lg min-h-[100px] flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-200 p-4 hover:border-brand-500 hover:bg-brand-50/30'>
                          <input ref={permitInputRef} type='file' accept='image/jpeg,image/png,image/jpg' className='hidden' onChange={handlePermitChange} />
                          <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='1.5'>
                            <path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' />
                            <polyline points='14 2 14 8 20 8' />
                          </svg>
                          <div className='text-[12px] text-neutral-500 text-center'>
                            Upload DTI permit or <span className='text-brand-600 font-semibold'>browse files</span>
                          </div>
                          <div className='text-[10px] text-neutral-400'>JPG, PNG — Max 5MB</div>
                        </div>
                        )}
                  </FormField>
                </FormRow>
              )}
              <FormRow cols={1}>
                <FormField label='Terms & Conditions' error={errors.additional_details?.[0]}>
                  <div className='space-y-2'>
                    {form.additional_details.map((item, idx) => (
                      <div key={idx} className='flex items-start gap-2'>
                        <span className='flex-shrink-0 w-5 h-[38px] flex items-center justify-center text-[11px] font-semibold text-neutral-400'>{idx + 1}.</span>
                        <TextInput
                          placeholder={`e.g., ${idx === 0 ? 'Valid for dine-in only' : 'Cannot be combined with other offers'}`}
                          value={item}
                          onChange={(e) => {
                            const updated = [...form.additional_details]
                            updated[idx] = e.target.value
                            updateField('additional_details', updated)
                          }}
                        />
                        {form.additional_details.length > 1 && (
                          <button
                            type='button'
                            onClick={() => updateField('additional_details', form.additional_details.filter((_, i) => i !== idx))}
                            className='flex-shrink-0 w-[38px] h-[38px] rounded-lg border border-neutral-200 bg-white flex items-center justify-center text-neutral-400 hover:text-error hover:border-error/30 hover:bg-error-light transition-colors cursor-pointer'
                          >
                            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type='button'
                      onClick={() => updateField('additional_details', [...form.additional_details, ''])}
                      className='inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0 mt-1'
                    >
                      <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                      Add condition
                    </button>
                  </div>
                </FormField>
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><circle cx='12' cy='12' r='10'/><circle cx='12' cy='12' r='6'/><circle cx='12' cy='12' r='2'/></svg>}
              title='Targeting'
            >
              <FormRow cols={1}>
                <FormField label='Business Organization' helper='Select the organization to choose applicable stores.'>
                  <SearchableSelect
                    endpoint={ENDPOINTS.business.list}
                    value={selectedBizOrgId}
                    initialLabel={selectedBizOrgName}
                    onChange={(val) => { setSelectedBizOrgId(val); setSelectedStoreIds([]) }}
                    placeholder='Select business organization...'
                  />
                </FormField>
              </FormRow>
              {selectedBizOrgId && (
                <FormRow cols={1}>
                  <FormField label='Applicable Stores' required helper='Select stores where this coupon can be used.' error={errors.merchant_ids?.[0]}>
                    <PaginatedCheckList
                      items={orgMerchants}
                      selectedIds={selectedStoreIds}
                      onToggle={toggleStore}
                      displayKey='name'
                      loading={loadingMerchants}
                      emptyMessage='No active stores found for this organization.'
                    />
                  </FormField>
                </FormRow>
              )}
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

              {(form.discount_type === 'percentage' || form.discount_type === 'fixed_amount') && (
                <>
                  <FormRow cols={2}>
                    <FormField label='Discount Value' required error={errors.discount_value?.[0]}>
                      <InputWithAddon addon={form.discount_type === 'percentage' ? '%' : '₱'} type='number' placeholder='0' value={form.discount_value} onChange={(e) => updateField('discount_value', e.target.value)} />
                    </FormField>
                    <FormField label='Minimum Purchase' helper='Min. purchase required (0 = no minimum).'>
                      <InputWithAddon addon='₱' type='number' placeholder='0.00' value={form.min_spend} onChange={(e) => updateField('min_spend', e.target.value)} />
                    </FormField>
                  </FormRow>
                  {form.discount_type === 'percentage' && (
                    <>
                      <FormRow cols={2}>
                        <FormField label='Maximum Discount Cap' helper='Cap the discount amount for percentage type.'>
                          <InputWithAddon addon='₱' type='number' placeholder='No limit' value={form.max_cap_amount} onChange={(e) => updateField('max_cap_amount', e.target.value)} />
                        </FormField>
                        <FormField label='Max Cap Percentage' helper='Maximum discount percentage (0-100).'>
                          <InputWithAddon addon='%' addonPosition='right' type='number' placeholder='No limit' min='0' max='100' value={form.max_cap_percentage} onChange={(e) => updateField('max_cap_percentage', e.target.value)} />
                        </FormField>
                      </FormRow>
                      <FormRow cols={2}>
                        <FormField label='Number of Coupons' required helper='Total number of coupons to generate.' error={errors.number_of_coupons?.[0]}>
                          <NumberInput placeholder='1' value={form.number_of_coupons} onChange={(e) => updateField('number_of_coupons', e.target.value)} />
                        </FormField>
                      </FormRow>
                    </>
                  )}
                  {form.discount_type === 'fixed_amount' && (
                    <FormRow cols={1}>
                      <FormField label='Number of Coupons' required helper='Total number of coupons to generate.' error={errors.number_of_coupons?.[0]}>
                        <NumberInput placeholder='1' value={form.number_of_coupons} onChange={(e) => updateField('number_of_coupons', e.target.value)} />
                      </FormField>
                    </FormRow>
                  )}
                </>
              )}

              {form.discount_type === 'buy_x_get_y' && (
                <>
                  <div className='space-y-3'>
                    <div>
                      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-2'>Buy Items (X)</div>
                      <div className='space-y-2'>
                        {bogoItems.filter((item) => item.type === 'bogo_type_x').map((item) => {
                          const realIdx = bogoItems.indexOf(item)
                          return (
                            <div key={realIdx} className='flex items-center gap-2'>
                              <Select
                                value={item.service_id}
                                onChange={(e) => updateBogoItem(realIdx, 'service_id', e.target.value)}
                                options={[
                                  { value: '', label: 'Select service...' },
                                  ...availableServices.map((s) => ({ value: s.id, label: `${s.name}${s.group ? ` (${s.group})` : ''}` }))
                                ]}
                              />
                              <NumberInput placeholder='Qty' value={item.quantity} onChange={(e) => updateBogoItem(realIdx, 'quantity', e.target.value)} className='!w-[80px]' />
                              {bogoItems.filter((i) => i.type === 'bogo_type_x').length > 1 && (
                                <button type='button' onClick={() => removeBogoItem(realIdx)} className='flex-shrink-0 w-8 h-8 rounded-lg border border-neutral-200 bg-white flex items-center justify-center text-neutral-400 hover:text-error hover:border-error/30 cursor-pointer'>
                                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                                </button>
                              )}
                            </div>
                          )
                        })}
                        <button type='button' onClick={() => addBogoItem('bogo_type_x')} className='inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0'>
                          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                          Add buy item
                        </button>
                      </div>
                    </div>
                    <div className='border-t border-dashed border-neutral-200 pt-3'>
                      <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600 mb-2'>Get Items (Y)</div>
                      <div className='space-y-2'>
                        {bogoItems.filter((item) => item.type === 'bogo_type_y').map((item) => {
                          const realIdx = bogoItems.indexOf(item)
                          return (
                            <div key={realIdx} className='flex items-center gap-2'>
                              <Select
                                value={item.service_id}
                                onChange={(e) => updateBogoItem(realIdx, 'service_id', e.target.value)}
                                options={[
                                  { value: '', label: 'Select service...' },
                                  ...availableServices.map((s) => ({ value: s.id, label: `${s.name}${s.group ? ` (${s.group})` : ''}` }))
                                ]}
                              />
                              <NumberInput placeholder='Qty' value={item.quantity} onChange={(e) => updateBogoItem(realIdx, 'quantity', e.target.value)} className='!w-[80px]' />
                              {bogoItems.filter((i) => i.type === 'bogo_type_y').length > 1 && (
                                <button type='button' onClick={() => removeBogoItem(realIdx)} className='flex-shrink-0 w-8 h-8 rounded-lg border border-neutral-200 bg-white flex items-center justify-center text-neutral-400 hover:text-error hover:border-error/30 cursor-pointer'>
                                  <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                                </button>
                              )}
                            </div>
                          )
                        })}
                        <button type='button' onClick={() => addBogoItem('bogo_type_y')} className='inline-flex items-center gap-1.5 text-[12px] font-semibold text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0'>
                          <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                          Add get item
                        </button>
                      </div>
                    </div>
                  </div>
                  {availableServices.length === 0 && !loadingServices && (
                    <div className='text-[12px] text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2'>
                      No services available for this merchant.
                    </div>
                  )}
                  {loadingServices && <div className='text-[12px] text-neutral-400 py-2'>Loading services...</div>}
                  <FormRow cols={1}>
                    <FormField label='Number of Coupons' required helper='Total number of coupons to generate.' error={errors.number_of_coupons?.[0]}>
                      <NumberInput placeholder='1' value={form.number_of_coupons} onChange={(e) => updateField('number_of_coupons', e.target.value)} />
                    </FormField>
                  </FormRow>
                </>
              )}

              {form.discount_type === 'freebies' && (
                <>
                  <FormRow cols={1}>
                    <FormField label='Freebie Services' helper='Select the services included as freebies.' error={errors.promotion_services_list?.[0]}>
                      <PaginatedCheckList
                        items={availableServices}
                        selectedIds={freebieServiceIds}
                        onToggle={toggleFreebieService}
                        variant='pill'
                        groupKey='group'
                        loading={loadingServices}
                        emptyMessage='No services available for this merchant.'
                      />
                    </FormField>
                  </FormRow>
                  <FormRow cols={1}>
                    <FormField label='Number of Coupons' required helper='Total number of coupons to generate.' error={errors.number_of_coupons?.[0]}>
                      <NumberInput placeholder='1' value={form.number_of_coupons} onChange={(e) => updateField('number_of_coupons', e.target.value)} />
                    </FormField>
                  </FormRow>
                </>
              )}
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z'/><circle cx='12' cy='12' r='3'/></svg>}
              title='Settings'
            >
              <div className='space-y-3'>
                <div className='flex items-center justify-between py-2'>
                  <div>
                    <div className='text-[13px] font-medium text-neutral-700'>Limited Time Offer</div>
                    <div className='text-[11px] text-neutral-400'>Mark this coupon as a limited time offer</div>
                  </div>
                  <button
                    type='button'
                    onClick={() => setIsLto(!isLto)}
                    className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer border-none ${isLto ? 'bg-brand-600' : 'bg-neutral-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm ${isLto ? 'translate-x-4' : ''}`} />
                  </button>
                </div>
                <div className='border-t border-neutral-100' />
                <div className='flex items-center justify-between py-2'>
                  <div>
                    <div className='text-[13px] font-medium text-neutral-700'>Stackable</div>
                    <div className='text-[11px] text-neutral-400'>Allow combining with another promotion</div>
                  </div>
                  <button
                    type='button'
                    onClick={() => { setIsStackable(!isStackable); if (isStackable) setStackablePromoCode('') }}
                    className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer border-none ${isStackable ? 'bg-brand-600' : 'bg-neutral-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow-sm ${isStackable ? 'translate-x-4' : ''}`} />
                  </button>
                </div>
                {isStackable && (
                  <FormRow cols={1}>
                    <FormField label='Stack with Promotion' required helper='Select the running promotion this coupon can be combined with.' error={errors.stackable_promo_code?.[0]}>
                      <Select
                        value={stackablePromoCode}
                        onChange={(e) => setStackablePromoCode(e.target.value)}
                        options={[
                          { value: '', label: 'Select a promotion...' },
                          ...existingPromos.map((p) => ({ value: p.coupon_code, label: `${p.name} (${p.coupon_code})` }))
                        ]}
                      />
                    </FormField>
                  </FormRow>
                )}
              </div>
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
              <div className='mt-4'>
                <div className='flex items-center justify-between mb-3'>
                  <div className='text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-600'>Available Days & Hours</div>
                  <div className='flex items-center gap-1.5'>
                    {[
                      { label: 'All', value: 'all' },
                      { label: 'Weekdays', value: 'weekdays' },
                      { label: 'Weekends', value: 'weekends' }
                    ].map((opt) => {
                      const isActive = opt.value === 'all'
                        ? ALL_DAYS.every((d) => daySchedule[d].enabled)
                        : opt.value === 'weekdays'
                          ? WEEKDAYS.every((d) => daySchedule[d].enabled) && WEEKENDS.every((d) => !daySchedule[d].enabled)
                          : WEEKENDS.every((d) => daySchedule[d].enabled) && WEEKDAYS.every((d) => !daySchedule[d].enabled)
                      return (
                        <button
                          key={opt.value}
                          type='button'
                          onClick={() => setDayGroup(opt.value)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${isActive ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-neutral-500 border-neutral-200 hover:border-brand-300 hover:text-brand-600'}`}
                        >
                          {opt.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
                <div className='space-y-2'>
                  {ALL_DAYS.map((day) => (
                    <div key={day} className={`rounded-lg border transition-colors ${daySchedule[day].enabled ? 'border-brand-200 bg-brand-50/30' : 'border-neutral-200 bg-neutral-50/50'}`}>
                      <div className='flex items-start justify-between px-3 py-2.5'>
                        <label className='flex items-center gap-2.5 cursor-pointer select-none mt-1'>
                          <div
                            className={`w-4 h-4 rounded border-[1.5px] flex items-center justify-center transition-all ${daySchedule[day].enabled ? 'bg-[#4FA968] border-[#4FA968]' : 'border-neutral-300 bg-white hover:border-[#4FA968]'}`}
                            onClick={() => toggleDay(day)}
                          >
                            {daySchedule[day].enabled && <svg width='9' height='9' viewBox='0 0 24 24' fill='none' stroke='#fff' strokeWidth='3'><polyline points='20 6 9 17 4 12' /></svg>}
                          </div>
                          <span className={`text-[13px] font-medium w-[36px] ${daySchedule[day].enabled ? 'text-neutral-800' : 'text-neutral-400'}`}>{DAY_LABELS[day]}</span>
                        </label>
                        {daySchedule[day].enabled && (() => {
                          const overlap = slotsOverlap(daySchedule[day].slots)
                          return (
                            <div className='flex flex-col gap-1.5'>
                              {daySchedule[day].slots.map((slot, si) => {
                                const isOverlapping = overlap && (overlap[0] === si || overlap[1] === si)
                                return (
                                  <div key={si} className='flex items-center gap-2 text-[12px]'>
                                    <TimeInput value={slot.start} onChange={(e) => updateSlotTime(day, si, 'start', e.target.value)} className={`w-[140px] !py-1.5 !text-[12px] ${isOverlapping ? '!border-red-400 !ring-red-100' : ''}`} />
                                    <span className='text-neutral-400'>to</span>
                                    <TimeInput value={slot.end} onChange={(e) => updateSlotTime(day, si, 'end', e.target.value)} className={`w-[140px] !py-1.5 !text-[12px] ${isOverlapping ? '!border-red-400 !ring-red-100' : ''}`} />
                                    {daySchedule[day].slots.length > 1 && (
                                      <button type='button' onClick={() => removeSlot(day, si)} className='w-6 h-6 rounded flex items-center justify-center text-neutral-400 hover:text-error hover:bg-error-light border-none bg-transparent cursor-pointer'>
                                        <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                                      </button>
                                    )}
                                  </div>
                                )
                              })}
                              {overlap && (
                                <div className='text-[10px] text-red-500 font-medium'>Time slots overlap — please adjust</div>
                              )}
                              <div className='flex items-center gap-3'>
                                <button type='button' onClick={() => addSlot(day)} className='inline-flex items-center gap-1 text-[11px] font-medium text-brand-600 hover:text-brand-700 bg-transparent border-none cursor-pointer p-0'>
                                  <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>
                                  Add hours
                                </button>
                                <button type='button' onClick={() => applyToAllDays(day)} className='inline-flex items-center gap-1 text-[11px] font-medium text-neutral-400 hover:text-brand-600 bg-transparent border-none cursor-pointer p-0'>
                                  <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M16 3h5v5'/><path d='M4 20L21 3'/><path d='M21 16v5h-5'/><path d='M15 15l6 6'/><path d='M4 4l5 5'/></svg>
                                  Apply to all
                                </button>
                              </div>
                            </div>
                          )
                        })()}
                        {!daySchedule[day].enabled && (
                          <span className='text-[11px] text-neutral-400 italic mt-1'>Closed</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </FormCard>
          </div>

          <div className='flex flex-col gap-5'>
            <div className='sticky top-6 flex flex-col gap-5'>
              <div>
                <div className='flex items-center gap-2 mb-3'>
                  <div className='w-5 h-5 rounded-full bg-brand-100 flex items-center justify-center'>
                    <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='#195C4E' strokeWidth='2.5'><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'/><line x1='7' y1='7' x2='7.01' y2='7'/></svg>
                  </div>
                  <span className='text-[13px] font-semibold text-neutral-700'>Coupon Preview</span>
                </div>
                <CouponPreview
                  bannerSrc={bannerPreview}
                  title={form.name
                    ? (form.discount_type === 'buy_x_get_y'
                        ? `Buy & Get FREE — ${form.name}`
                        : form.discount_type === 'freebies'
                          ? `FREE — ${form.name}`
                          : previewDiscount ? `Get ${previewDiscount} OFF ${form.name}` : form.name)
                    : null}
                  description={form.description}
                  discountLabel={previewDiscount ? `${previewDiscount} OFF` : null}
                  couponsLeft={form.number_of_coupons ? Number(form.number_of_coupons) : null}
                  validRange={form.coupon_start && form.coupon_expiry ? `${form.coupon_start} – ${form.coupon_expiry}` : null}
                  terms={form.additional_details}
                />
              </div>

              <div className='bg-white border border-neutral-200 rounded-xl p-5 shadow-sm'>
                <div className='flex items-center gap-2 mb-3'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#195C4E' strokeWidth='2'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>
                  <span className='text-[13px] font-semibold text-neutral-700'>Coupon Banner</span>
                </div>
                {bannerPreview
                  ? (
                    <div className='relative rounded-lg overflow-hidden border border-neutral-200'>
                      <img src={bannerPreview} alt='Banner' className='w-[320px] h-[200px] rounded-md object-cover' />
                      <button type='button' onClick={removeBanner} className='absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 border-none cursor-pointer'>
                        <svg width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><line x1='18' y1='6' x2='6' y2='18'/><line x1='6' y1='6' x2='18' y2='18'/></svg>
                      </button>
                    </div>
                    )
                  : (
                    <div onClick={() => bannerInputRef.current?.click()} onDragOver={(e) => e.preventDefault()} onDrop={handleBannerDrop} className='border-2 border-dashed border-neutral-300 rounded-lg min-h-[100px] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all duration-200 p-4 hover:border-brand-500 hover:bg-brand-50/30'>
                      <input ref={bannerInputRef} type='file' accept='image/jpeg,image/png,image/jpg' className='hidden' onChange={handleBannerChange} />
                      <svg width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='#9ca3af' strokeWidth='1.5'>
                        <polyline points='16 16 12 12 8 16' />
                        <line x1='12' y1='12' x2='12' y2='21' />
                        <path d='M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3' />
                      </svg>
                      <div className='text-[12px] text-neutral-500 text-center'>
                        Drop image here or <span className='text-brand-600 font-semibold'>browse files</span>
                      </div>
                      <div className='text-[10px] text-neutral-400 text-center'>PNG, JPG — Max 5MB</div>
                      <div className='text-[10px] text-neutral-400 text-center'>Required: 320 × 200px</div>
                    </div>
                    )}
              </div>

              <div className='bg-white border border-neutral-200 rounded-xl p-5 shadow-sm'>
                <div className='flex items-center gap-2 mb-3'>
                  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='#195C4E' strokeWidth='2'><path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/><polyline points='14 2 14 8 20 8'/></svg>
                  <span className='text-[13px] font-semibold text-neutral-700'>Coupon Summary</span>
                </div>
                <div className='space-y-2 text-[12px]'>
                  {[
                    { label: 'Discount', value: previewDiscount ? (form.discount_type === 'buy_x_get_y' ? 'Buy X Get Y' : form.discount_type === 'freebies' ? 'Freebie' : `${previewDiscount} OFF`) : '—', highlight: true },
                    { label: 'Type', value: form.discount_type ? form.discount_type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '—' },
                    { label: 'Validity', value: form.coupon_start && form.coupon_expiry ? `${Math.ceil((new Date(form.coupon_expiry) - new Date(form.coupon_start)) / 86400000)} days` : '—' },
                    { label: 'Start Date', value: form.coupon_start || '—' },
                    { label: 'End Date', value: form.coupon_expiry || '—' },
                    { label: 'Usage Limit', value: form.number_of_coupons || 'Unlimited' },
                    { label: 'Limited Offer', value: isLto ? 'Yes' : 'No' },
                    { label: 'Stackable', value: isStackable ? (stackablePromoCode || 'Yes') : 'No' },
                    { label: 'Status', value: coupon?.status ? coupon.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '—' },
                  ].map((item) => (
                    <div key={item.label} className='flex justify-between'>
                      <span className='text-neutral-500'>{item.label}</span>
                      <span className={item.highlight ? 'font-bold text-brand-600' : 'font-semibold text-neutral-700'}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className='flex items-center justify-between mt-8 pt-6 border-t border-neutral-200'>
          <Button variant='outline' onClick={() => router.push(`/coupons/${id}`)}>Cancel</Button>
          <Button variant='action' loading={isSubmitting} onClick={handleSubmit} icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>}>
            Save Changes
          </Button>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
      {cropSrc && (
        <ImageCropper
          src={cropSrc}
          fileName={cropFileName}
          aspect={320 / 200}
          outputWidth={320}
          outputHeight={200}
          onCropDone={handleCropDone}
          onCancel={handleCropCancel}
        />
      )}
    </AppLayout>
  )
}
