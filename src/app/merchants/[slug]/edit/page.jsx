'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import useSWR from 'swr'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import AppLayout from '@/components/layout/AppLayout'
import FormCard from '@/components/ui/FormCard'
import FormField from '@/components/ui/FormField'
import FormRow from '@/components/ui/FormRow'
import { TextInput, Select } from '@/components/ui/Input'
import SearchableSelect from '@/components/ui/SearchableSelect'
import MapPicker from '@/components/ui/MapPicker'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import useToast from '@/hooks/useToast'
import useDetail from '@/hooks/useDetail'
import Skeleton from '@/components/ui/Skeleton'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function EditFormSkeleton () {
  return (
    <div className='pb-4 animate-pulse'>
      <div className='mb-5'>
        <Skeleton height={14} width={130} />
      </div>

      <div className='mb-7'>
        <Skeleton height={24} width={180} className='mb-2' />
        <Skeleton height={14} width={280} />
      </div>

      <div className='bg-surface-base border border-neutral-200 rounded-lg p-6 shadow-sm'>
        <div className='flex items-center gap-2 mb-[18px]'>
          <Skeleton width={28} height={28} rounded='rounded-sm' />
          <Skeleton height={15} width={150} />
        </div>

        <div className='grid grid-cols-1 gap-4 mb-4'>
          <div>
            <Skeleton height={12} width={100} className='mb-2' />
            <Skeleton height={40} width='100%' rounded='rounded-md' />
          </div>
        </div>
        <div className='grid grid-cols-2 gap-4 mb-4'>
          <div>
            <Skeleton height={12} width={90} className='mb-2' />
            <Skeleton height={40} width='100%' rounded='rounded-md' />
          </div>
          <div>
            <Skeleton height={12} width={160} className='mb-2' />
            <Skeleton height={40} width='100%' rounded='rounded-md' />
          </div>
        </div>
        <div className='grid grid-cols-1 gap-4 mb-4'>
          <div>
            <Skeleton height={12} width={180} className='mb-2' />
            <Skeleton height={40} width='100%' rounded='rounded-md' />
          </div>
        </div>
        <div className='grid grid-cols-2 gap-4 mb-4'>
          <div>
            <Skeleton height={12} width={80} className='mb-2' />
            <Skeleton height={40} width='100%' rounded='rounded-md' />
          </div>
          <div>
            <Skeleton height={12} width={70} className='mb-2' />
            <Skeleton height={40} width='100%' rounded='rounded-md' />
          </div>
        </div>
        <div className='grid grid-cols-1 gap-4'>
          <div>
            <Skeleton height={12} width={80} className='mb-2' />
            <Skeleton height={40} width='100%' rounded='rounded-md' />
          </div>
        </div>
      </div>

      <div className='mt-5' />

      <div className='bg-surface-base border border-neutral-200 rounded-lg p-6 shadow-sm'>
        <div className='flex items-center gap-2 mb-[18px]'>
          <Skeleton width={28} height={28} rounded='rounded-sm' />
          <Skeleton height={15} width={70} />
        </div>
        <Skeleton height={250} width='100%' rounded='rounded-md' />
      </div>

      <div className='flex items-center justify-end gap-3 mt-8 pt-6 border-t border-neutral-200'>
        <Skeleton height={38} width={80} rounded='rounded-md' />
        <Skeleton height={38} width={130} rounded='rounded-md' />
      </div>
    </div>
  )
}

export default function EditMerchantPage () {
  const { slug } = useParams()
  const router = useRouter()
  const hasAccess = usePermissionGuard('merchant.update')
  const { toast, showToast, dismissToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: merchant, isLoading: detailLoading, mutate: mutateDetail } = useDetail(ENDPOINTS.merchants.detail, slug)
  const { data: lobData } = useSWR(ENDPOINTS.lob.flatList)
  const orgId = watch('organization_id')
  const { data: cityData } = useSWR(ENDPOINTS.address.cities)

  const lobOptions = lobData?.data || lobData || []
  const cityOptions = cityData?.data || cityData || []

  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isDirty }, setError: setFieldError } = useForm()
  const [isFormReset, setIsFormReset] = useState(false)

  const selectedLobId = watch('line_of_business_id')
  const { data: filterData } = useSWR(
    selectedLobId ? ENDPOINTS.filters.flatList(selectedLobId) : null
  )
  const filterOptions = filterData?.data || filterData || []

  useEffect(() => {
    if (merchant && lobOptions.length > 0) {
      const existingFilterIds = (merchant.generalFilters || []).map((f) => String(f.id))
      const addr = merchant.address || {}
      const orgId = merchant.businessOrganization?.id || merchant.business_organization_id || ''
      const cityId = addr.city?.id || addr.city_id || ''
      reset({
        business_name: merchant.name || '',
        branch_name: merchant.branch || '',
        line_of_business_id: String(merchant.line_of_business || ''),
        organization_id: orgId ? String(orgId) : '',
        registration_number: merchant.registration_no || '',
        description: merchant.description || '',
        tin_number: merchant.tin_number || '',
        store_link: merchant.store_link || '',
        general_filter_ids: existingFilterIds,
        address_line_1: addr.address_line_1 || '',
        address_line_2: addr.address_line_2 || '',
        city_id: cityId ? String(cityId) : '',
        postal_code: addr.postal_code || '',
        landmark: addr.landmark || ''
      })
      setIsFormReset(true)
    }
  }, [merchant, lobOptions, cityOptions, reset])

  const handleBeforeUnload = useCallback((e) => {
    if (isDirty && isFormReset) {
      e.preventDefault()
    }
  }, [isDirty, isFormReset])

  useEffect(() => {
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [handleBeforeUnload])

  function handleNavigateBack () {
    if (isDirty && isFormReset) {
      if (!window.confirm('You have unsaved changes. Are you sure you want to leave?')) return
    }
    router.push(`/merchants/${slug}`)
  }

  async function onSubmit (data) {
    setIsSubmitting(true)
    try {
      await api.put(ENDPOINTS.merchants.update(slug), {
        business_name: data.business_name,
        branch_name: data.branch_name,
        line_of_business_id: data.line_of_business_id,
        registration_number: data.registration_number || undefined,
        organization_id: data.organization_id ? Number(data.organization_id) : undefined,
        description: data.description || undefined,
        tin_number: data.tin_number || undefined,
        store_link: data.store_link || undefined,
        coordinates: data.coordinates || undefined,
        general_filter_ids: data.general_filter_ids?.length ? data.general_filter_ids.map(Number) : [],
        address_line_1: data.address_line_1 || undefined,
        address_line_2: data.address_line_2 || undefined,
        city_id: data.city_id ? Number(data.city_id) : undefined,
        postal_code: data.postal_code || undefined,
        landmark: data.landmark || undefined
      })
      await mutateDetail()
      showToast({ title: 'Merchant updated', description: 'Changes saved successfully' })
      setTimeout(() => router.push(`/merchants/${slug}`), 1000)
    } catch (err) {
      if (err.errors) {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { message: Array.isArray(messages) ? messages[0] : messages })
        })
      }
      showToast({ title: 'Update failed', description: err.message || 'Please check the form and try again', variant: 'error' })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!hasAccess) return null

  if (detailLoading) {
    return (
      <AppLayout breadcrumbs={['Operations', 'Merchants', 'Edit Merchant']}>
        <EditFormSkeleton />
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Operations', 'Merchants', merchant?.name || 'Edit', 'Edit']}>
      <Toast toast={toast} onDismiss={dismissToast} />
      <div className='pb-4'>
        <button
          type='button'
          onClick={handleNavigateBack}
          className='inline-flex items-center gap-1.5 text-brand-600 text-[13px] font-semibold no-underline mb-5 transition-opacity hover:opacity-75 cursor-pointer bg-transparent border-none p-0'
        >
          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'><polyline points='15 18 9 12 15 6' /></svg>
          Back to Merchant
        </button>

        <div className='mb-7'>
          <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-1'>Edit Merchant</h1>
          <p className='text-[14px] text-neutral-600'>Update merchant information for {merchant?.name}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <FormCard
            icon={<svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><circle cx='12' cy='12' r='10'/><line x1='12' y1='8' x2='12' y2='12'/><line x1='12' y1='16' x2='12.01' y2='16'/></svg>}
            title='General Information'
          >
            <FormRow cols={1}>
              <FormField label='Business Name' required error={errors.business_name?.message}>
                <TextInput
                  placeholder='Enter business name'
                  {...register('business_name', { required: 'Business name is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
                />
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
                <Select {...register('line_of_business_id', { required: 'Line of business is required' })}>
                  <option value=''>Search or select category...</option>
                  {Array.isArray(lobOptions) && lobOptions.map((lob) => (
                    <option key={lob.id || lob.uuid} value={lob.id || lob.uuid}>
                      {lob.name || lob.title}
                    </option>
                  ))}
                </Select>
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Business Organization' error={errors.organization_id?.message}>
                <SearchableSelect
                  endpoint={ENDPOINTS.business.list}
                  value={orgId}
                  onChange={(val) => { setValue('organization_id', val, { shouldValidate: true, shouldDirty: true }) }}
                  placeholder='Search business organization...'
                  error={errors.organization_id?.message}
                />
                <input type='hidden' {...register('organization_id')} />
              </FormField>
            </FormRow>
            {Array.isArray(filterOptions) && filterOptions.length > 0 && (
              <FormRow cols={1}>
                <FormField label='General Filters'>
                  <div className='flex flex-wrap gap-3'>
                    {filterOptions.map((filter) => (
                      <label key={filter.id} className='inline-flex items-center gap-2 cursor-pointer text-[13px] text-neutral-700'>
                        <input
                          type='checkbox'
                          value={String(filter.id)}
                          className='w-4 h-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500'
                          {...register('general_filter_ids')}
                        />
                        {filter.name}
                      </label>
                    ))}
                  </div>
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
            icon={<svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'/><polyline points='9 22 9 12 15 12 15 22'/></svg>}
            title='Address'
          >
            <FormRow cols={1}>
              <FormField label='Address Line 1' error={errors.address_line_1?.message}>
                <TextInput
                  placeholder='Unit, Building, Street'
                  {...register('address_line_1', { maxLength: { value: 255, message: 'Max 255 characters' } })}
                />
              </FormField>
            </FormRow>
            <FormRow cols={1}>
              <FormField label='Address Line 2' error={errors.address_line_2?.message}>
                <TextInput
                  placeholder='Barangay, Subdivision (optional)'
                  {...register('address_line_2', { maxLength: { value: 255, message: 'Max 255 characters' } })}
                />
              </FormField>
            </FormRow>
            <FormRow cols={3}>
              <FormField label='City' error={errors.city_id?.message}>
                <Select {...register('city_id')}>
                  <option value=''>Select city...</option>
                  {Array.isArray(cityOptions) && cityOptions.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label='Postal Code' error={errors.postal_code?.message}>
                <TextInput
                  placeholder='e.g. 1000'
                  {...register('postal_code', { maxLength: { value: 20, message: 'Max 20 characters' } })}
                />
              </FormField>
              <FormField label='Landmark' error={errors.landmark?.message}>
                <TextInput
                  placeholder='Near landmark (optional)'
                  {...register('landmark', { maxLength: { value: 255, message: 'Max 255 characters' } })}
                />
              </FormField>
            </FormRow>
          </FormCard>

          <div className='mt-5' />

          <FormCard
            icon={<svg width='15' height='15' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><path d='M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'/><circle cx='12' cy='10' r='3'/></svg>}
            title='Location'
          >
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
          </FormCard>

          <div className='flex items-center justify-end gap-3 mt-8 pt-6 border-t border-neutral-200'>
            <Button variant='outline' type='button' onClick={handleNavigateBack}>Cancel</Button>
            <Button
              variant='action'
              type='submit'
              loading={isSubmitting}
              icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>}
            >
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  )
}
