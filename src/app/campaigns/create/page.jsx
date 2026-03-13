'use client'

import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import PageHeader from '@/components/ui/PageHeader'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import AppLayout from '@/components/layout/AppLayout'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function CreateCampaignPage () {
  const router = useRouter()
  const hasAccess = usePermissionGuard('campaign.create')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [error, setError] = useState(null)

  const { register, handleSubmit, setError: setFieldError, formState: { errors } } = useForm({
    defaultValues: {
      campaign_name: '',
      campaign_type: 'image_banner',
      target_url: '',
      start_date: '',
      end_date: '',
    }
  })

  async function onSubmit (data) {
    setIsSubmitting(true)
    setError(null)
    try {
      const res = await api.post(ENDPOINTS.campaigns.list, data)
      router.push(`/campaigns/${res.data?.id || ''}`)
    } catch (err) {
      if (err.errors && typeof err.errors === 'object') {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { type: 'server', message: Array.isArray(messages) ? messages[0] : messages })
        })
      } else {
        setError(err.message || 'Failed to create campaign')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function onSaveDraft (data) {
    setIsSavingDraft(true)
    setError(null)
    try {
      const res = await api.post(ENDPOINTS.campaigns.list, { ...data, is_draft: true })
      router.push(`/campaigns/${res.data?.id || ''}`)
    } catch (err) {
      if (err.errors && typeof err.errors === 'object') {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { type: 'server', message: Array.isArray(messages) ? messages[0] : messages })
        })
      } else {
        setError(err.message || 'Failed to save draft')
      }
    } finally {
      setIsSavingDraft(false)
    }
  }

  if (!hasAccess) return null

  return (
    <AppLayout breadcrumbs={['Content', 'Campaigns', 'Create']}>
      <div className='p-6'>
        <PageHeader
          title='Create Campaign'
          subtitle='Set up a new marketing campaign for your ads'
          backHref='/campaigns'
        />

      <div className='max-w-2xl mx-auto'>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className='bg-white rounded-2xl border border-neutral-200 p-6 space-y-5'>
            <FormField label='Campaign Name' error={errors.campaign_name?.message} required>
              <Input
                placeholder='e.g., Summer Sale 2026'
                {...register('campaign_name', { required: 'Campaign name is required' })}
              />
            </FormField>

            <FormField label='Campaign Type' error={errors.campaign_type?.message} required>
              <select
                className='w-full h-[38px] px-3 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 appearance-none'
                {...register('campaign_type', { required: 'Campaign type is required' })}
              >
                <option value='image_banner'>Image Banner</option>
                <option value='pop_up_ad'>Pop-up Ad</option>
              </select>
            </FormField>

            <FormField label='Target URL' error={errors.target_url?.message} required>
              <Input
                type='url'
                placeholder='https://example.com'
                {...register('target_url', {
                  required: 'Target URL is required',
                  pattern: { value: /^https?:\/\/.+/, message: 'Must be a valid URL' }
                })}
              />
            </FormField>

            <div className='grid grid-cols-2 gap-4 max-sm:grid-cols-1'>
              <FormField label='Start Date' error={errors.start_date?.message} required>
                <Input
                  type='date'
                  {...register('start_date', { required: 'Start date is required' })}
                />
              </FormField>
              <FormField label='End Date' error={errors.end_date?.message} required>
                <Input
                  type='date'
                  {...register('end_date', { required: 'End date is required' })}
                />
              </FormField>
            </div>

            {error && (
              <div className='bg-error-light border border-error/20 rounded-lg px-3 py-2 text-[12px] text-error'>
                {error}
              </div>
            )}

            <div className='flex items-center justify-end gap-3 pt-4 border-t border-neutral-100'>
              <Button variant='outline' type='button' onClick={() => router.push('/campaigns')}>
                Cancel
              </Button>
              <Button variant='ghost' type='button' loading={isSavingDraft} disabled={isSubmitting || isSavingDraft} onClick={handleSubmit(onSaveDraft)}>
                {isSavingDraft ? 'Saving...' : 'Save as Draft'}
              </Button>
              <Button type='submit' loading={isSubmitting} disabled={isSubmitting || isSavingDraft}>
                {isSubmitting ? 'Creating...' : 'Create Campaign'}
              </Button>
            </div>
          </div>
        </form>
        </div>
      </div>
    </AppLayout>
  )
}
