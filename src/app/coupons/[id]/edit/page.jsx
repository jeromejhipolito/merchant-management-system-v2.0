'use client'
import { useParams, useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select, DateInput, NumberInput, Textarea, InputWithAddon } from '@/components/ui/Input'
import { ToggleRow } from '@/components/ui/Toggle'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import { useState, useEffect, useCallback } from 'react'
import useDetail from '@/hooks/useDetail'
import useMutation from '@/hooks/useMutation'
import useToast from '@/hooks/useToast'
import { ENDPOINTS } from '@/lib/endpoints'

function formatLabel (value) {
  if (!value || typeof value !== 'string') return '—'
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export default function EditPromotionPage () {
  const { id } = useParams()
  const router = useRouter()
  const { data: coupon, isLoading: isLoadingDetail } = useDetail(ENDPOINTS.promotions.detail, id)
  const { mutate: updatePromotion, isLoading: isSubmitting } = useMutation('put')
  const { toast, showToast, dismissToast } = useToast()
  const [errors, setErrors] = useState({})
  const [initialized, setInitialized] = useState(false)

  const [form, setForm] = useState({
    coupon_code: '',
    name: '',
    description: '',
    discount_type: 'percentage',
    discount_value: '',
    min_spend: '',
    max_cap_amount: '',
    max_cap_percentage: '',
    number_of_coupons: '',
    coupon_start: '',
    coupon_expiry: '',
    is_vat_inclusive: true,
    is_stackability: false,
    is_lto: false
  })

  useEffect(() => {
    if (coupon && !initialized) {
      setForm({
        coupon_code: coupon.coupon_code || coupon.code || '',
        name: coupon.name || coupon.title || '',
        description: coupon.description || '',
        discount_type: coupon.discount_type || 'percentage',
        discount_value: coupon.discount_value != null ? String(coupon.discount_value) : '',
        min_spend: coupon.min_spend != null ? String(coupon.min_spend) : '',
        max_cap_amount: coupon.max_cap_amount != null ? String(coupon.max_cap_amount) : '',
        max_cap_percentage: coupon.max_cap_percentage != null ? String(coupon.max_cap_percentage) : '',
        number_of_coupons: coupon.number_of_coupons != null ? String(coupon.number_of_coupons) : '',
        coupon_start: coupon.coupon_start ? coupon.coupon_start.split(' ')[0] : '',
        coupon_expiry: coupon.coupon_expiry ? coupon.coupon_expiry.split(' ')[0] : '',
        is_vat_inclusive: coupon.is_vat_inclusive ?? true,
        is_stackability: coupon.is_stackability ?? false,
        is_lto: coupon.is_lto ?? false
      })
      setInitialized(true)
    }
  }, [coupon, initialized])

  const updateField = useCallback((field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => ({ ...prev, [field]: undefined }))
  }, [])

  const handleSubmit = useCallback(async () => {
    setErrors({})
    try {
      await updatePromotion(ENDPOINTS.promotions.update(id), {
        name: form.name,
        coupon_code: form.coupon_code || undefined,
        description: form.description || undefined,
        discount_type: form.discount_type,
        discount_value: form.discount_value ? Number(form.discount_value) : undefined,
        coupon_start: form.coupon_start || undefined,
        coupon_expiry: form.coupon_expiry || undefined,
        number_of_coupons: form.number_of_coupons ? Number(form.number_of_coupons) : 1,
        is_lto: form.is_lto,
        is_customized: !!form.coupon_code,
        is_set_min_spend: !!form.min_spend,
        min_spend: form.min_spend ? Number(form.min_spend) : undefined,
        is_set_max_cap: !!(form.max_cap_amount || form.max_cap_percentage),
        max_cap_amount: form.max_cap_amount ? Number(form.max_cap_amount) : undefined,
        max_cap_percentage: form.max_cap_percentage ? Number(form.max_cap_percentage) : undefined,
        is_vat_inclusive: form.is_vat_inclusive,
        is_stackability: form.is_stackability,
        promotion_applicable_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((d) => ({ day: d, start_time: '00:00', end_time: '23:59' }))
      })
      showToast({ title: 'Coupon updated', description: `${form.name || form.coupon_code} has been updated successfully` })
      setTimeout(() => router.push(`/coupons/${id}`), 1000)
    } catch (err) {
      const serverErrors = err?.response?.data?.errors
      if (serverErrors) {
        setErrors(serverErrors)
        const firstError = Object.values(serverErrors).flat()[0]
        showToast({ title: 'Validation error', description: firstError, variant: 'error' })
      } else {
        showToast({ title: 'Error', description: err?.response?.data?.message || 'Failed to update coupon', variant: 'error' })
      }
    }
  }, [form, id, updatePromotion, router, showToast])

  if (isLoadingDetail) {
    return (
      <AppLayout breadcrumbs={['Management', 'Coupons', 'Edit']}>
        <div className='flex items-center justify-center py-20 text-neutral-400'>Loading...</div>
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

        <div className='max-w-[800px]'>
          <div className='flex flex-col gap-5'>
            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'/><line x1='7' y1='7' x2='7.01' y2='7'/></svg>}
              title='Basic Information'
            >
              <FormRow cols={1}>
                <FormField label='Coupon Code' required error={errors.coupon_code?.[0]}>
                  <TextInput placeholder='e.g., SUMMER25' className='font-mono uppercase' value={form.coupon_code} onChange={(e) => updateField('coupon_code', e.target.value.toUpperCase())} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Title' required error={errors.name?.[0]}>
                  <TextInput placeholder='e.g., Summer Sale 25% Off' value={form.name} onChange={(e) => updateField('name', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={1}>
                <FormField label='Description'>
                  <Textarea placeholder='Describe the promotion...' value={form.description} onChange={(e) => updateField('description', e.target.value)} />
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
                <FormField label='Minimum Purchase'>
                  <InputWithAddon addon='₱' type='number' placeholder='0.00' value={form.min_spend} onChange={(e) => updateField('min_spend', e.target.value)} />
                </FormField>
              </FormRow>
              <FormRow cols={2}>
                <FormField label='Maximum Discount Cap'>
                  <InputWithAddon addon='₱' type='number' placeholder='No limit' value={form.max_cap_amount} onChange={(e) => updateField('max_cap_amount', e.target.value)} />
                </FormField>
                <FormField label='Number of Coupons' required error={errors.number_of_coupons?.[0]}>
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
            </FormCard>

            <FormCard
              icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><circle cx='12' cy='12' r='10'/><path d='M12 6v6l4 2'/></svg>}
              title='Settings'
            >
              <ToggleRow label='VAT Inclusive' subtitle='Include VAT in the discount calculation' enabled={form.is_vat_inclusive} onToggle={() => updateField('is_vat_inclusive', !form.is_vat_inclusive)} />
              <ToggleRow label='Stackable' subtitle='Allow stacking with other promotions' enabled={form.is_stackability} onToggle={() => updateField('is_stackability', !form.is_stackability)} />
              <ToggleRow label='Limited Time Offer' subtitle='Mark as a limited time promotion' enabled={form.is_lto} onToggle={() => updateField('is_lto', !form.is_lto)} />
            </FormCard>
          </div>

          <div className='flex items-center justify-between mt-8 pt-6 border-t border-neutral-200'>
            <Button variant='outline' onClick={() => router.push(`/coupons/${id}`)}>Cancel</Button>
            <Button variant='action' loading={isSubmitting} onClick={handleSubmit} icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
