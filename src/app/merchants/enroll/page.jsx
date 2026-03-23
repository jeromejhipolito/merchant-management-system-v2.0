'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import useSWR from 'swr'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select } from '@/components/ui/Input'
import SearchableSelect from '@/components/ui/SearchableSelect'
import MapPicker from '@/components/ui/MapPicker'
import PaginatedCheckList from '@/components/ui/PaginatedCheckList'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import useToast from '@/hooks/useToast'
import ImageCropper from '@/components/ui/ImageCropper'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function generatePassword (length = 14) {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*'
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export default function EnrollMerchantPage () {
  const router = useRouter()
  const { toast, showToast, dismissToast } = useToast()
  const [showPass, setShowPass] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [cropSrc, setCropSrc] = useState(null)

  const { register, handleSubmit, setValue, watch, formState: { errors, isDirty }, setError: setFieldError } = useForm({
    defaultValues: {
      business_name: '',
      branch_name: '',
      line_of_business_id: '',
      organization_id: '',
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: generatePassword(),
      city_id: '',
      postal_code: '',
      landmark: '',
      address: '',
      store_email: '',
      store_phone: '',
      coordinates: { long: 121.0244, lat: 14.5547 }
    }
  })

  const password = watch('password')
  const selectedLobId = watch('line_of_business_id')

  const orgId = watch('organization_id')
  const cityId = watch('city_id')
  const { data: filterData } = useSWR(
    selectedLobId ? ENDPOINTS.filters.flatList(selectedLobId) : null
  )

  const filterOptions = filterData?.data || filterData || []

  const handleBeforeUnload = useCallback((e) => {
    if (isDirty) {
      e.preventDefault()
    }
  }, [isDirty])

  useEffect(() => {
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [handleBeforeUnload])

  function handleNavigateBack () {
    if (isDirty) {
      if (!window.confirm('You have unsaved changes. Are you sure you want to leave?')) return
    }
    router.push('/merchants')
  }

  function regeneratePassword () {
    setValue('password', generatePassword())
  }

  function handleLogoFileSelect (e) {
    const file = e.target.files?.[0]
    if (!file) return
    setCropSrc(URL.createObjectURL(file))
    e.target.value = ''
  }

  function handleLogoCropDone (croppedFile, previewUrl) {
    setCropSrc(null)
    setLogoFile(croppedFile)
    setLogoPreview(previewUrl)
  }

  async function onSubmit (data) {
    setIsSubmitting(true)
    try {
      const payload = {
        business_name: data.business_name,
        branch_name: data.branch_name,
        line_of_business_id: data.line_of_business_id,
        organization_id: data.organization_id ? Number(data.organization_id) : undefined,
        registration_no: data.registration_number || undefined,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        password: data.password,
        city_id: data.city_id,
        postal_code: data.postal_code,
        landmark: data.landmark,
        address: data.address,
        coordinates: data.coordinates || undefined,
        general_filter_ids: data.general_filter_ids?.length ? data.general_filter_ids.map(Number) : undefined,
        store_email: data.store_email || undefined,
        store_phone: data.store_phone || undefined,
        phone: data.phone || undefined
      }

      if (logoFile) {
        const formData = new FormData()
        Object.entries(payload).forEach(([key, value]) => {
          if (value === undefined) return
          if (Array.isArray(value)) {
            value.forEach((v, i) => formData.append(`${key}[${i}]`, v))
          } else if (typeof value === 'object' && value !== null) {
            Object.entries(value).forEach(([k, v]) => formData.append(`${key}[${k}]`, v))
          } else {
            formData.append(key, value)
          }
        })
        formData.append('logo', logoFile)
        await api.post(ENDPOINTS.merchants.manualCreate, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        await api.post(ENDPOINTS.merchants.manualCreate, payload)
      }
      showToast({ title: 'Merchant enrolled', description: 'New merchant account created successfully' })
      setTimeout(() => router.push('/merchants'), 1000)
    } catch (err) {
      if (err.errors) {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { message: Array.isArray(messages) ? messages[0] : messages })
        })
      }
      showToast({ title: 'Enrollment failed', description: err.message || 'Please check the form and try again', variant: 'error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AppLayout breadcrumbs={['Operations', 'Merchants', 'Enroll Merchant']}>
      <Toast toast={toast} onDismiss={dismissToast} />
      <div className='pb-4'>
        <button
          type='button'
          onClick={handleNavigateBack}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer bg-transparent border-none'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Merchants
        </button>

        <div className='mb-7'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Manual Enrollment</h1>
          <p className='text-[14px] text-neutral-500'>Create a new merchant account manually</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <FormCard
            icon={<svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><circle cx='12' cy='12' r='10'/><line x1='12' y1='8' x2='12' y2='12'/><line x1='12' y1='16' x2='12.01' y2='16'/></svg>}
            title='General Information'
          >
            <FormRow cols={2}>
              <FormField label='Business Name' required error={errors.business_name?.message}>
                <TextInput
                  placeholder='Enter business name'
                  {...register('business_name', { required: 'Business name is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
                />
              </FormField>
              <FormField label='Merchant Logo'>
                <div className='flex items-center gap-3'>
                  {logoPreview ? (
                    <div className='relative w-[64px] h-[64px] rounded-lg overflow-hidden border border-neutral-200 flex-shrink-0'>
                      <img src={logoPreview} alt='Merchant logo' className='w-full h-full object-cover' />
                      <button
                        type='button'
                        onClick={() => { setLogoFile(null); setLogoPreview(null) }}
                        className='absolute -top-0.5 -right-0.5 w-4 h-4 bg-error text-white rounded-full flex items-center justify-center text-[9px] leading-none shadow cursor-pointer hover:bg-error/80 border-none'
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className='w-[64px] h-[64px] rounded-lg border-2 border-dashed border-neutral-200 flex items-center justify-center flex-shrink-0'>
                      <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-neutral-300'>
                        <rect x='3' y='3' width='18' height='18' rx='2' /><circle cx='8.5' cy='8.5' r='1.5' /><polyline points='21 15 16 10 5 21' />
                      </svg>
                    </div>
                  )}
                  <label className='inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-action border border-action/30 rounded-lg bg-action-light hover:bg-action/15 transition-colors cursor-pointer'>
                    {logoPreview ? 'Change Logo' : 'Upload Logo'}
                    <input type='file' accept='image/jpeg,image/png,image/svg+xml' onChange={handleLogoFileSelect} className='hidden' />
                  </label>
                  <span className='text-[11px] text-neutral-400'>Optional</span>
                </div>
              </FormField>
            </FormRow>
            <FormRow cols={2}>
              <FormField label='Branch Name' required error={errors.branch_name?.message}>
                <TextInput
                  placeholder='Enter branch name'
                  {...register('branch_name', { required: 'Branch name is required', maxLength: { value: 255, message: 'Max 255 characters' } })}
                />
              </FormField>
              <FormField label='Business Registration Number'>
                <TextInput placeholder='e.g. 2026-001234-56' {...register('registration_number')} />
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Category / Line of Business' required error={errors.line_of_business_id?.message}>
                <SearchableSelect
                  endpoint={ENDPOINTS.lob.flatList}
                  value={selectedLobId}
                  onChange={(val) => { setValue('line_of_business_id', val, { shouldValidate: true, shouldDirty: true }) }}
                  placeholder='Search or select category...'
                  error={errors.line_of_business_id?.message}
                />
                <input type='hidden' {...register('line_of_business_id', { required: 'Line of business is required' })} />
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Business Organization' required error={errors.organization_id?.message}>
                <SearchableSelect
                  endpoint={ENDPOINTS.business.list}
                  value={orgId}
                  onChange={(val) => { setValue('organization_id', val, { shouldValidate: true, shouldDirty: true }) }}
                  placeholder='Search business organization...'
                  error={errors.organization_id?.message}
                />
                <input type='hidden' {...register('organization_id', { required: 'Business organization is required' })} />
              </FormField>
            </FormRow>
            {Array.isArray(filterOptions) && filterOptions.length > 0 && (
              <FormRow cols={1}>
                <FormField label='General Filters'>
                  <PaginatedCheckList
                    items={filterOptions}
                    selectedIds={watch('general_filter_ids') || []}
                    onToggle={(id) => {
                      const current = watch('general_filter_ids') || []
                      const updated = current.includes(id) ? current.filter((i) => i !== id) : [...current, id]
                      setValue('general_filter_ids', updated, { shouldDirty: true })
                    }}
                  />
                </FormField>
              </FormRow>
            )}
            <FormRow cols={2}>
              <FormField label='TIN Number'>
                <TextInput placeholder='e.g. 123-456-789-000' {...register('tin_number')} />
              </FormField>
              <FormField label='Store Link'>
                <TextInput placeholder='e.g. https://store.example.com' {...register('store_link')} />
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Description'>
                <TextInput placeholder='Business description' {...register('description')} />
              </FormField>
            </FormRow>
          </FormCard>

          <div className='mt-5' />

          <FormCard
            icon={<svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2'/><circle cx='12' cy='7' r='4'/></svg>}
            title='Account Information'
          >
            <FormRow cols={2}>
              <FormField label='First Name' required error={errors.first_name?.message}>
                <TextInput
                  placeholder='Enter first name'
                  {...register('first_name', { required: 'First name is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
                />
              </FormField>
              <FormField label='Last Name' required error={errors.last_name?.message}>
                <TextInput
                  placeholder='Enter last name'
                  {...register('last_name', { required: 'Last name is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
                />
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Email Address' required error={errors.email?.message}>
                <TextInput
                  type='email'
                  placeholder='merchant@example.com'
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email format' }
                  })}
                />
              </FormField>
            </FormRow>
            <FormRow cols={2}>
              <FormField label='Phone Number' id='phone'>
                <div className='flex'>
                  <div className='flex items-center gap-1.5 h-[38px] px-3 bg-neutral-50 border border-neutral-200 border-r-0 rounded-l-lg text-[13px] font-semibold text-neutral-700 flex-shrink-0'>
                    <span className='text-sm'>🇵🇭</span>
                    +63
                  </div>
                  <input
                    id='phone'
                    type='tel'
                    aria-label='Phone Number'
                    className='flex-1 h-[38px] px-3 text-[13px] bg-white border border-neutral-200 rounded-r-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                    placeholder='9XX XXX XXXX'
                    {...register('phone')}
                  />
                </div>
              </FormField>
              <FormField label='Password' required error={errors.password?.message}>
                <div className='relative flex'>
                  <input
                    type={showPass ? 'text' : 'password'}
                    id='password'
                    aria-label='Password'
                    className='flex-1 h-[38px] px-3 pr-20 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                    readOnly
                    {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Min 8 characters' } })}
                  />
                  <div className='absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1'>
                    <button type='button' onClick={regeneratePassword} aria-label='Generate new password' className='w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer bg-transparent border-none'>
                      <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><polyline points='23 4 23 10 17 10'/><path d='M20.49 15a9 9 0 11-2.12-9.36L23 10'/></svg>
                    </button>
                    <button type='button' onClick={() => setShowPass(!showPass)} aria-label={showPass ? 'Hide password' : 'Show password'} className='w-7 h-7 flex items-center justify-center text-neutral-400 hover:text-neutral-600 transition-colors cursor-pointer bg-transparent border-none'>
                      <svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'><path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/><circle cx='12' cy='12' r='3'/></svg>
                    </button>
                  </div>
                </div>
              </FormField>
            </FormRow>
          </FormCard>

          <div className='mt-5' />

          <FormCard
            icon={<svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><path d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'/><circle cx='12' cy='10' r='3'/></svg>}
            title='Location & Contact'
          >
            <FormRow cols={2}>
              <FormField label='Country'>
                <Select disabled>
                  <option value='ph'>Philippines</option>
                </Select>
              </FormField>
              <FormField label='City' required error={errors.city_id?.message}>
                <SearchableSelect
                  endpoint={ENDPOINTS.address.cities}
                  value={cityId}
                  onChange={(val) => { setValue('city_id', val, { shouldValidate: true, shouldDirty: true }) }}
                  placeholder='Search city...'
                  error={errors.city_id?.message}
                />
                <input type='hidden' {...register('city_id', { required: 'City is required' })} />
              </FormField>
            </FormRow>
            <FormRow cols={2}>
              <FormField label='Postal Code' required error={errors.postal_code?.message}>
                <TextInput
                  placeholder='e.g. 1200'
                  {...register('postal_code', { required: 'Postal code is required' })}
                />
              </FormField>
              <FormField label='Landmark' required error={errors.landmark?.message}>
                <TextInput
                  placeholder='Nearby landmark'
                  {...register('landmark', { required: 'Landmark is required', maxLength: { value: 255, message: 'Max 255 characters' } })}
                />
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Address' required error={errors.address?.message}>
                <TextInput
                  placeholder='Full street address'
                  {...register('address', { required: 'Address is required', maxLength: { value: 255, message: 'Max 255 characters' } })}
                />
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Map Location'>
                <MapPicker
                  mode='edit'
                  initialPosition={{ lat: 14.5547, lng: 121.0244 }}
                  onLocationSelect={(pos) => {
                    setValue('coordinates', { long: pos.lng, lat: pos.lat })
                  }}
                />
              </FormField>
            </FormRow>
            <FormRow cols={2}>
              <FormField label='Store Email'>
                <TextInput type='email' placeholder='store@example.com' {...register('store_email')} />
              </FormField>
              <FormField label='Store Phone' id='store_phone'>
                <div className='flex'>
                  <div className='flex items-center gap-1.5 h-[38px] px-3 bg-neutral-50 border border-neutral-200 border-r-0 rounded-l-lg text-[13px] font-semibold text-neutral-700 flex-shrink-0'>
                    <span className='text-sm'>🇵🇭</span>
                    +63
                  </div>
                  <input
                    id='store_phone'
                    type='tel'
                    aria-label='Store Phone'
                    className='flex-1 h-[38px] px-3 text-[13px] bg-white border border-neutral-200 rounded-r-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400'
                    placeholder='9XX XXX XXXX'
                    {...register('store_phone')}
                  />
                </div>
              </FormField>
            </FormRow>
          </FormCard>

          <div className='flex items-center justify-end gap-3 mt-8 pt-6 border-t border-neutral-200'>
            <Button variant='outline' type='button' onClick={handleNavigateBack}>Cancel</Button>
            <Button
              variant='action'
              type='submit'
              loading={isSubmitting}
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>}
            >
              Save Merchant
            </Button>
          </div>
        </form>
      </div>

      {cropSrc && (
        <ImageCropper
          src={cropSrc}
          fileName='merchant-logo.jpg'
          aspect={1}
          outputWidth={300}
          outputHeight={300}
          onCropDone={handleLogoCropDone}
          onCancel={() => setCropSrc(null)}
        />
      )}
    </AppLayout>
  )
}
