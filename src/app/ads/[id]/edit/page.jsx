'use client'
import { useParams, useRouter } from 'next/navigation'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select, DateInput } from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import PageSkeleton from '@/components/ui/PageSkeleton'
import PlacementTypeGrid from '@/components/ads/PlacementTypeGrid'
import PlacementPreview from '@/components/ads/PlacementPreview'
import AdSummary from '@/components/ads/AdSummary'
import PlacementGuide from '@/components/ads/PlacementGuide'
import BannerUpload from '@/components/ads/BannerUpload'
import AdsTermsModal from '@/components/ads/AdsTermsModal'
import { useState, useEffect, useMemo, useCallback } from 'react'
import useMutation from '@/hooks/useMutation'
import useToast from '@/hooks/useToast'
import useDetail from '@/hooks/useDetail'
import useAuthStore from '@/stores/authStore'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'

const LINK_TYPE_OPTIONS = [
  { value: '', label: 'Select link type' },
  { value: 'outside_link', label: 'Outside Link' },
  { value: 'store_link', label: 'Store Link' },
  { value: 'coupon_link', label: 'Coupon Link' },
]

function formatDateForInput (dateStr) {
  if (!dateStr) return ''
  return dateStr.split(' ')[0].split('T')[0]
}

const EDITABLE_STATUSES = ['draft', 'for_review', 'rejected']

export default function EditAdPage () {
  const { id } = useParams()
  const router = useRouter()
  const hasAccess = usePermissionGuard('ads.update')

  const adDetailEndpoint = useCallback((adId) => `${ENDPOINTS.ads.detail(adId)}?include=adsCategory,adsCategoryLocation,merchant,promotion`, [])
  const { data: rawAd, isLoading: isLoadingAd } = useDetail(adDetailEndpoint, id)
  const { mutate: updateAd, isLoading: isSubmitting } = useMutation('put')
  const { toast, showToast, dismissToast } = useToast()
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    if (!rawAd || !rawAd.status) return
    if (!EDITABLE_STATUSES.includes(rawAd.status)) {
      router.replace(`/ads/${id}`)
    }
  }, [rawAd, id, router])

  const userRole = useMemo(() => {
    const roles = user?.roles || user?.data?.roles
    if (!roles?.length) return null
    const first = roles[0]
    return first?.name || first?.attributes?.name || (typeof first === 'string' ? first : null)
  }, [user])
  const isAdmin = userRole && userRole !== 'merchant'

  const [categories, setCategories] = useState([])
  const [merchants, setMerchants] = useState([])
  const [promotions, setPromotions] = useState([])
  const [form, setForm] = useState({
    ads_campaign_name: '',
    ads_category_id: '',
    ads_category_location_id: '',
    merchant_id: '',
    link_type: '',
    outside_link: '',
    promotion_id: '',
    start_date: '',
    end_date: '',
    daily_budget: '',
    total_budget: '',
    i_understand: false,
  })
  const [banner, setBanner] = useState(null)
  const [errors, setErrors] = useState({})
  const [termsOpen, setTermsOpen] = useState(false)
  const [initialized, setInitialized] = useState(false)
  const existingBannerUrl = rawAd?.meta?.media?.ads_banners || rawAd?.media?.ads_banners || null
  const closeTerms = useCallback(() => setTermsOpen(false), [])

  useEffect(() => {
    api.get(`${ENDPOINTS.ads.categories}?include=adsCategoryLocations`).then((res) => {
      const items = res.data?.data || res.data || []
      const included = res.included || res.data?.included || []
      const parsed = items.map((item) => {
        const attrs = item.attributes || item
        const locs = item.relationships?.adsCategoryLocations?.data || []
        const resolvedLocs = locs.map((loc) => {
          const found = included.find((inc) => String(inc.id) === String(loc.id))
          return found ? { id: found.id, ...(found.attributes || {}) } : { id: loc.id }
        })
        return { id: item.id, name: attrs.name, slug: attrs.slug, status: attrs.status, locations: resolvedLocs }
      })
      setCategories(parsed.filter((c) => c.status === 'active'))
    }).catch(() => {})
  }, [])

  useEffect(() => {
    api.get(ENDPOINTS.promotions.list).then((res) => {
      const items = res.data?.data || res.data || []
      const parsed = items.map((item) => {
        const attrs = item.attributes || item
        return { id: item.id, name: attrs.name || attrs.coupon_code || `Promotion ${item.id}` }
      })
      setPromotions(parsed)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!isAdmin) return
    api.get(`${ENDPOINTS.merchants.list}?per_page=100`).then((res) => {
      const items = res.data?.data || res.data || []
      const parsed = items.map((item) => {
        const attrs = item.attributes || item
        return { id: item.id, name: attrs.name || attrs.business_name || `Merchant ${item.id}` }
      })
      setMerchants(parsed)
    }).catch(() => {})
  }, [isAdmin])

  useEffect(() => {
    if (!rawAd || initialized) return
    const categoryId = rawAd.adsCategory?.id ?? rawAd.ads_category_id ?? ''
    const locationId = rawAd.adsCategoryLocation?.id ?? rawAd.ads_category_location_id ?? ''
    const merchantId = rawAd.merchant?.id ?? rawAd.merchant_id ?? ''

    const promotionId = rawAd.promotion?.id ?? rawAd.promotion_id ?? ''

    setForm({
      ads_campaign_name: rawAd.ads_campaign_name || '',
      ads_category_id: categoryId ? String(categoryId) : '',
      ads_category_location_id: locationId ? String(locationId) : '',
      merchant_id: merchantId ? String(merchantId) : '',
      link_type: rawAd.link_type || '',
      outside_link: rawAd.outside_link || '',
      promotion_id: promotionId ? String(promotionId) : '',
      start_date: formatDateForInput(rawAd.start_date),
      end_date: formatDateForInput(rawAd.end_date),
      daily_budget: '',
      total_budget: '',
      i_understand: !!rawAd.i_understand,
    })
    setInitialized(true)
  }, [rawAd, initialized])

  const merchantOptions = useMemo(() => [
    { value: '', label: 'Select merchant' },
    ...merchants.map((m) => ({ value: String(m.id), label: m.name }))
  ], [merchants])

  const promotionOptions = useMemo(() => [
    { value: '', label: 'Select promotion' },
    ...promotions.map((p) => ({ value: String(p.id), label: p.name }))
  ], [promotions])

  const HIDDEN_SLUGS = ['featured_promo', 'recommendation', 'mobile_full']

  const allLocations = useMemo(() => {
    const raw = !form.ads_category_id
      ? categories.flatMap((c) => c.locations || [])
      : categories.find((c) => String(c.id) === String(form.ads_category_id))?.locations || []
    return raw.filter((loc) => {
      const slug = loc.slug?.value || loc.slug || ''
      return !HIDDEN_SLUGS.includes(slug)
    })
  }, [form.ads_category_id, categories])

  const selectedLocation = useMemo(() => {
    if (!form.ads_category_location_id) return null
    return allLocations.find((loc) => String(loc.id) === String(form.ads_category_location_id)) || null
  }, [form.ads_category_location_id, allLocations])

  const categoryOptions = useMemo(() =>
    categories.map((c) => ({ value: String(c.id), label: c.name }))
  , [categories])

  const updateField = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'ads_category_id') next.ads_category_location_id = ''
      if (field === 'link_type' && value !== 'coupon_link') next.promotion_id = ''
      return next
    })
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: null }))
  }

  const handlePlacementSelect = (loc) => {
    const cat = categories.find((c) => (c.locations || []).some((l) => String(l.id) === String(loc.id)))
    setForm((prev) => ({
      ...prev,
      ads_category_id: cat ? String(cat.id) : prev.ads_category_id,
      ads_category_location_id: String(loc.id),
    }))
    if (errors.ads_category_location_id) setErrors((prev) => ({ ...prev, ads_category_location_id: null }))
    if (errors.ads_category_id) setErrors((prev) => ({ ...prev, ads_category_id: null }))
  }

  const needsPlacement = allLocations.length > 0

  const validateForm = () => {
    const newErrors = {}
    if (!form.ads_campaign_name.trim()) newErrors.ads_campaign_name = 'Campaign name is required.'
    if (!form.ads_category_id) newErrors.ads_category_id = 'Please select a category.'
    if (needsPlacement && !form.ads_category_location_id) newErrors.ads_category_location_id = 'Please select a placement type.'
    if (!form.start_date) newErrors.start_date = 'Start date is required.'
    if (!form.end_date) newErrors.end_date = 'End date is required.'
    if (form.start_date && form.end_date && new Date(form.end_date) <= new Date(form.start_date)) {
      newErrors.end_date = 'End date must be after start date.'
    }
    if (!form.i_understand) newErrors.i_understand = 'You must agree to the terms and conditions.'
    if (form.link_type === 'outside_link' && !form.outside_link.trim()) {
      newErrors.outside_link = 'Target URL is required for outside links.'
    }
    if (form.link_type === 'coupon_link' && !form.promotion_id) {
      newErrors.promotion_id = 'Please select a promotion for coupon links.'
    }
    if (isAdmin && !form.merchant_id) newErrors.merchant_id = 'Please select a merchant.'
    return newErrors
  }

  const handleSubmit = async () => {
    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      showToast({ title: 'Validation error', description: 'Please fill in all required fields.', variant: 'error' })
      return
    }

    const formData = new FormData()
    formData.append('ads_campaign_name', form.ads_campaign_name)
    formData.append('ads_category_id', form.ads_category_id)
    if (form.ads_category_location_id) formData.append('ads_category_location_id', form.ads_category_location_id)
    formData.append('start_date', form.start_date)
    formData.append('end_date', form.end_date)
    formData.append('i_understand', form.i_understand ? '1' : '0')
    formData.append('is_lottie_file', banner?.name?.endsWith('.json') ? '1' : '0')
    formData.append('_method', 'PUT')

    if (isAdmin && form.merchant_id) formData.append('merchant_id', form.merchant_id)
    if (form.link_type) formData.append('link_type', form.link_type)
    if (form.link_type === 'outside_link' && form.outside_link) formData.append('outside_link', form.outside_link)
    if (form.link_type === 'coupon_link' && form.promotion_id) formData.append('promotion_id', form.promotion_id)
    if (form.daily_budget) formData.append('daily_budget', form.daily_budget)
    if (form.total_budget) formData.append('total_budget', form.total_budget)
    if (banner) formData.append('banner', banner)

    try {
      setErrors({})
      await updateAd(ENDPOINTS.ads.update(id), formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      showToast({ title: 'Ad updated successfully', variant: 'success' })
      router.push(`/ads/${id}`)
    } catch (err) {
      const errorMessage = err?.message || err?.response?.data?.message || 'Please check the form and try again.'
      if (err?.errors) {
        setErrors(err.errors)
      }
      if (err?.status === 422 && errorMessage.includes('cannot update')) {
        showToast({ title: 'Cannot edit this ad', description: 'This ad can only be edited when in Draft, For Review, or Rejected status.', variant: 'error' })
        return
      }
      showToast({ title: 'Failed to update ad', description: errorMessage, variant: 'error' })
    }
  }

  if (!hasAccess) return null
  if (isLoadingAd) return <PageSkeleton />

  return (
    <AppLayout breadcrumbs={['Operations', 'Ads', 'Edit Ad']}>
      {toast && <Toast {...toast} onDismiss={dismissToast} />}
      <div className='pb-4'>
        <a onClick={() => router.push(`/ads/${id}`)} className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer'>
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Ad Detail
        </a>

        <div className='mb-6'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Edit Ad</h1>
          <p className='text-[14px] text-neutral-500'>Update the advertisement campaign details</p>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start'>
          <div className='flex flex-col gap-5'>
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><circle cx='12' cy='12' r='10'/><line x1='12' y1='8' x2='12' y2='12'/><line x1='12' y1='16' x2='12.01' y2='16'/></svg>}
              title='Basic Information'
            >
              <FormRow cols={2}>
                <FormField label='Campaign Name' required error={errors.ads_campaign_name}>
                  <TextInput
                    placeholder='e.g., Summer Hero Banner'
                    value={form.ads_campaign_name}
                    onChange={(e) => updateField('ads_campaign_name', e.target.value)}
                  />
                </FormField>
                <FormField label='Ad Category' required error={errors.ads_category_id}>
                  <Select
                    options={categoryOptions}
                    value={form.ads_category_id}
                    onChange={(e) => updateField('ads_category_id', e.target.value)}
                  />
                </FormField>
              </FormRow>
              {isAdmin && (
                <FormRow cols={2}>
                  <FormField label='Merchant' required error={errors.merchant_id}>
                    <Select
                      options={merchantOptions}
                      value={form.merchant_id}
                      onChange={(e) => updateField('merchant_id', e.target.value)}
                    />
                  </FormField>
                </FormRow>
              )}
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='3' width='7' height='7'/><rect x='14' y='3' width='7' height='7'/><rect x='3' y='14' width='7' height='7'/><rect x='14' y='14' width='7' height='7'/></svg>}
              title='Placement Type'
            >
              {errors.ads_category_location_id && (
                <p className='text-[12px] text-red-500 mb-3'>{errors.ads_category_location_id}</p>
              )}
              <PlacementTypeGrid
                locations={allLocations}
                selectedId={form.ads_category_location_id}
                onSelect={handlePlacementSelect}
              />
              {!allLocations.length && (
                <p className='text-[13px] text-neutral-400 text-center py-6'>No placement types available</p>
              )}
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' /><path d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' /></svg>}
              title='Link Settings'
            >
              <FormRow cols={2}>
                <FormField label='Link Type' error={errors.link_type}>
                  <Select
                    options={LINK_TYPE_OPTIONS}
                    value={form.link_type}
                    onChange={(e) => updateField('link_type', e.target.value)}
                  />
                </FormField>
                {form.link_type === 'outside_link' && (
                  <FormField label='Target URL' required error={errors.outside_link}>
                    <TextInput
                      type='url'
                      placeholder='https://...'
                      value={form.outside_link}
                      onChange={(e) => updateField('outside_link', e.target.value)}
                    />
                  </FormField>
                )}
                {form.link_type === 'coupon_link' && (
                  <FormField label='Promotion' required error={errors.promotion_id}>
                    <Select
                      options={promotionOptions}
                      value={form.promotion_id}
                      onChange={(e) => updateField('promotion_id', e.target.value)}
                    />
                  </FormField>
                )}
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='4' width='18' height='18' rx='2' ry='2'/><line x1='16' y1='2' x2='16' y2='6'/><line x1='8' y1='2' x2='8' y2='6'/><line x1='3' y1='10' x2='21' y2='10'/></svg>}
              title='Schedule & Budget'
            >
              <FormRow cols={2}>
                <FormField label='Start Date' required error={errors.start_date}>
                  <DateInput
                    value={form.start_date}
                    onChange={(e) => updateField('start_date', e.target.value)}
                  />
                </FormField>
                <FormField label='End Date' required error={errors.end_date}>
                  <DateInput
                    value={form.end_date}
                    onChange={(e) => updateField('end_date', e.target.value)}
                  />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Daily Budget' error={errors.daily_budget}>
                  <TextInput
                    type='number'
                    placeholder='0.00'
                    value={form.daily_budget}
                    onChange={(e) => updateField('daily_budget', e.target.value)}
                  />
                </FormField>
                <FormField label='Total Budget' error={errors.total_budget}>
                  <TextInput
                    type='number'
                    placeholder='0.00'
                    value={form.total_budget}
                    onChange={(e) => updateField('total_budget', e.target.value)}
                  />
                </FormField>
              </FormRow>
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><rect x='3' y='3' width='18' height='18' rx='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>}
              title='Creative Upload'
            >
              <FormRow cols={1}>
                <FormField label='Banner Image' error={errors.banner}>
                  <BannerUpload
                    onChange={setBanner}
                    selectedLocation={selectedLocation}
                    existingBannerUrl={existingBannerUrl}
                    placementRequired={needsPlacement}
                  />
                </FormField>
              </FormRow>
            </FormCard>

            <div className='flex items-start gap-2.5 p-4 bg-white border border-neutral-200 rounded-xl'>
              <input
                type='checkbox'
                id='i_understand'
                checked={form.i_understand}
                onChange={(e) => updateField('i_understand', e.target.checked)}
                className='mt-0.5 accent-brand-500'
              />
              <label htmlFor='i_understand' className='text-[13px] text-neutral-700 cursor-pointer'>
                I understand and agree to the{' '}
                <button
                  type='button'
                  onClick={(e) => { e.preventDefault(); setTermsOpen(true) }}
                  className='text-brand-600 font-medium underline underline-offset-2 hover:text-brand-700 transition-colors cursor-pointer'
                >
                  advertising terms and conditions
                </button>
              </label>
            </div>
            {errors.i_understand && <p className='text-[12px] text-red-500 -mt-3'>{errors.i_understand}</p>}
            <AdsTermsModal open={termsOpen} onClose={closeTerms} />

            <div className='flex items-center justify-between pt-6 border-t border-neutral-200'>
              <Button variant='outline' onClick={() => router.push(`/ads/${id}`)}>Cancel</Button>
              <Button variant='action' onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>

          <div className='flex flex-col gap-4 lg:sticky lg:top-6'>
            <PlacementPreview selectedLocation={selectedLocation} />
            <AdSummary
              merchantName={isAdmin ? merchants.find((m) => String(m.id) === String(form.merchant_id))?.name : null}
              placementName={selectedLocation?.name}
              startDate={form.start_date}
              endDate={form.end_date}
              dailyBudget={form.daily_budget}
              totalBudget={form.total_budget}
            />
            <PlacementGuide locations={allLocations} />
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
