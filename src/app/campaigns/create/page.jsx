'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import useToast from '@/hooks/useToast'
import PageHeader from '@/components/ui/PageHeader'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import AppLayout from '@/components/layout/AppLayout'
import CampaignCreativeUpload from '@/components/campaigns/CampaignCreativeUpload'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function CreateCampaignPage () {
  const router = useRouter()
  const hasAccess = usePermissionGuard('campaign.create')
  const { toast, showToast, dismissToast } = useToast()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [lottieFile, setLottieFile] = useState(null)

  const { register, handleSubmit, watch, setError: setFieldError, formState: { errors, isDirty } } = useForm({
    defaultValues: {
      campaign_name: '',
      campaign_type: 'image_banner',
      target_url: '',
      start_date: '',
      end_date: '',
    }
  })

  const campaignType = watch('campaign_type')

  useEffect(() => { document.title = 'Create Campaign - B-Ticket Merchant Management' }, [])

  useEffect(() => {
    if (!isDirty) return
    const handler = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  function buildFormData (data) {
    const formData = new FormData()
    formData.append('campaign_name', data.campaign_name)
    formData.append('campaign_type', data.campaign_type)
    formData.append('target_url', data.target_url)
    formData.append('start_date', data.start_date)
    formData.append('end_date', data.end_date)

    if (imageFile?.file) {
      formData.append('campaign_image', imageFile.file)
    }
    if (lottieFile?.file) {
      formData.append('campaign_lottie', lottieFile.file)
    }

    return formData
  }

  async function onSubmit (data) {
    setIsSubmitting(true)
    try {
      const formData = buildFormData(data)
      const res = await api.post(ENDPOINTS.campaigns.store, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      showToast({ title: 'Campaign created', description: 'Ready for publishing' })
      setTimeout(() => router.push(`/campaigns/${res.data?.id || ''}`), 500)
    } catch (err) {
      if (err.errors && typeof err.errors === 'object') {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { type: 'server', message: Array.isArray(messages) ? messages[0] : messages })
        })
      } else {
        showToast({ title: 'Error', description: err.message || 'Failed to create campaign', variant: 'error' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!hasAccess) return null

  return (
    <AppLayout breadcrumbs={['Operations', 'Campaigns', 'Create']}>
      <div className='p-6'>
        <PageHeader
          title='Create Campaign'
          subtitle='Set up a new marketing campaign'
          backHref='/campaigns'
        />

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className='grid grid-cols-3 gap-5 max-lg:grid-cols-1'>
            <div className='col-span-2'>
              <div className='bg-white rounded-2xl border border-neutral-200 p-6 space-y-5'>
                <FormField label='Campaign Name' error={errors.campaign_name?.message} required>
                  <Input
                    placeholder='e.g., Summer Sale 2026'
                    autoFocus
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
                      {...register('start_date', {
                        required: 'Start date is required',
                        validate: (value) => {
                          if (!value) return true
                          const today = new Date().toISOString().split('T')[0]
                          if (value < today) return 'Start date must be today or in the future'
                          return true
                        }
                      })}
                    />
                  </FormField>
                  <FormField label='End Date' error={errors.end_date?.message} required>
                    <Input
                      type='date'
                      {...register('end_date', {
                        required: 'End date is required',
                        validate: (value, formValues) => {
                          if (!value) return true
                          if (formValues.start_date && value <= formValues.start_date) return 'End date must be after start date'
                          return true
                        }
                      })}
                    />
                  </FormField>
                </div>
              </div>
            </div>

            <div className='space-y-5'>
              <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
                <div className='text-[14px] font-bold text-neutral-900 mb-1'>Campaign Creative</div>
                <div className='text-[11px] text-neutral-400 mb-4'>Upload a banner image or Lottie animation</div>
                <CampaignCreativeUpload
                  campaignType={campaignType}
                  value={imageFile}
                  onImageChange={setImageFile}
                  onLottieChange={setLottieFile}
                  error={errors.campaign_image?.message || errors.campaign_lottie?.message}
                />
              </div>
            </div>
          </div>

          <div className='flex items-center justify-end gap-3 mt-5'>
            <Button variant='outline' type='button' onClick={() => router.push('/campaigns')}>
              Cancel
            </Button>
            <Button type='submit' loading={isSubmitting} disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Campaign'}
            </Button>
          </div>
        </form>

        {toast && <Toast {...toast} onDismiss={dismissToast} />}
      </div>
    </AppLayout>
  )
}
