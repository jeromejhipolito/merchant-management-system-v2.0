'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import usePermissionGuard from '@/hooks/usePermissionGuard'
import { useForm } from 'react-hook-form'
import PageHeader from '@/components/ui/PageHeader'
import FormField from '@/components/ui/FormField'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import Toast from '@/components/ui/Toast'
import PageSkeleton from '@/components/ui/PageSkeleton'
import AppLayout from '@/components/layout/AppLayout'
import CampaignCreativeUpload from '@/components/campaigns/CampaignCreativeUpload'
import useToast from '@/hooks/useToast'
import useCampaignDetail from '@/hooks/useCampaignDetail'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

export default function EditCampaignPage () {
  const { id } = useParams()
  const router = useRouter()
  const hasAccess = usePermissionGuard('campaign.update')

  const { campaign, media, isLoading } = useCampaignDetail(id)
  const { toast, showToast, dismissToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [lottieFile, setLottieFile] = useState(null)

  const attrs = campaign?.attributes || campaign || {}
  const isEditable = attrs.status === 'ready_for_publish'

  useEffect(() => {
    if (attrs.campaign_name) document.title = `Edit ${attrs.campaign_name} - Campaigns - B-Ticket`
  }, [attrs.campaign_name])

  const existingImageUrl = media?.campaign_image?.url || null
  const existingIsLottie = media?.campaign_image?.is_lottie || false

  const { register, handleSubmit, watch, reset, setError: setFieldError, formState: { errors } } = useForm({
    defaultValues: {
      campaign_name: '',
      campaign_type: 'image_banner',
      target_url: '',
      start_date: '',
      end_date: '',
    }
  })

  const campaignType = watch('campaign_type')

  useEffect(() => {
    if (campaign) {
      const a = campaign.attributes || campaign
      reset({
        campaign_name: a.campaign_name || '',
        campaign_type: a.campaign_type || 'image_banner',
        target_url: a.target_url || '',
        start_date: a.start_date || '',
        end_date: a.end_date || '',
      })
    }
  }, [campaign, reset])

  async function onSubmit (data) {
    setIsSubmitting(true)
    try {
      const hasNewFile = imageFile?.file || lottieFile?.file

      if (hasNewFile) {
        const formData = new FormData()
        formData.append('_method', 'PUT')
        formData.append('campaign_name', data.campaign_name)
        formData.append('campaign_type', data.campaign_type)
        formData.append('target_url', data.target_url)
        formData.append('start_date', data.start_date)
        formData.append('end_date', data.end_date)
        if (imageFile?.file) formData.append('campaign_image', imageFile.file)
        if (lottieFile?.file) formData.append('campaign_lottie', lottieFile.file)

        await api.post(ENDPOINTS.campaigns.update(id), formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      } else {
        await api.put(ENDPOINTS.campaigns.update(id), data)
      }

      showToast({ title: 'Campaign updated', description: 'Changes saved successfully' })
      router.push(`/campaigns/${id}`)
    } catch (err) {
      if (err.errors && typeof err.errors === 'object') {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { type: 'server', message: Array.isArray(messages) ? messages[0] : messages })
        })
      } else {
        showToast({ title: 'Error', description: err.message || 'Failed to update campaign', variant: 'error' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <AppLayout breadcrumbs={['Operations', 'Campaigns', 'Edit']}><PageSkeleton /></AppLayout>

  if (!hasAccess) return null

  if (!campaign) {
    return (
      <AppLayout breadcrumbs={['Operations', 'Campaigns', 'Edit']}>
        <div className='p-6 text-center text-[13px] text-neutral-400'>Campaign not found.</div>
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Operations', 'Campaigns', 'Edit']}>
      <div className='p-6'>
        <PageHeader
          title='Edit Campaign'
          subtitle={attrs.campaign_name}
          backHref={`/campaigns/${id}`}
        />

        {!isEditable && (
          <div className='bg-warning-light border border-warning/20 rounded-lg px-4 py-3 text-[12px] text-warning-dark mb-4'>
            This campaign is <strong>{attrs.status_label || attrs.status}</strong> and cannot be edited. Unpublish it first to make changes.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className='grid grid-cols-3 gap-5 max-lg:grid-cols-1'>
            <div className='col-span-2'>
              <div className='bg-white rounded-2xl border border-neutral-200 p-6 space-y-5'>
                <FormField label='Campaign Name' error={errors.campaign_name?.message} required>
                  <Input
                    placeholder='e.g., Summer Sale 2026'
                    disabled={!isEditable}
                    {...register('campaign_name', { required: 'Campaign name is required' })}
                  />
                </FormField>

                <FormField label='Campaign Type' error={errors.campaign_type?.message} required>
                  <select
                    className='w-full h-[38px] px-3 text-[13px] bg-white border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 appearance-none disabled:opacity-50 disabled:cursor-not-allowed'
                    disabled={!isEditable}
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
                    disabled={!isEditable}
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
                      disabled={!isEditable}
                      {...register('start_date', { required: 'Start date is required' })}
                    />
                  </FormField>
                  <FormField label='End Date' error={errors.end_date?.message} required>
                    <Input
                      type='date'
                      disabled={!isEditable}
                      {...register('end_date', { required: 'End date is required' })}
                    />
                  </FormField>
                </div>
              </div>
            </div>

            <div className='space-y-5'>
              <div className='bg-white rounded-2xl border border-neutral-200 p-6'>
                <div className='text-[14px] font-bold text-neutral-900 mb-1'>Campaign Creative</div>
                <div className='text-[11px] text-neutral-400 mb-4'>
                  {existingImageUrl ? 'Current creative attached. Upload to replace.' : 'Upload a banner image or Lottie animation'}
                </div>
                {isEditable
                  ? (
                    <CampaignCreativeUpload
                      campaignType={campaignType}
                      value={imageFile}
                      existingUrl={!existingIsLottie ? existingImageUrl : null}
                      onImageChange={setImageFile}
                      onLottieChange={setLottieFile}
                      error={errors.campaign_image?.message || errors.campaign_lottie?.message}
                    />
                    )
                  : existingImageUrl
                    ? (
                      <div className='border border-neutral-200 rounded-lg overflow-hidden'>
                        {existingIsLottie
                          ? (
                            <div className='p-4 flex items-center gap-3 bg-neutral-50'>
                              <div className='w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0'>
                                <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' className='text-purple-600'>
                                  <polygon points='5 3 19 12 5 21 5 3' />
                                </svg>
                              </div>
                              <div>
                                <div className='text-[13px] font-semibold text-neutral-800'>Lottie Animation</div>
                                <div className='text-[11px] text-neutral-400'>Animated creative</div>
                              </div>
                            </div>
                            )
                          : (
                            <img src={existingImageUrl} alt={attrs.campaign_name} className='w-full h-auto max-h-[200px] object-contain bg-neutral-50' />
                            )}
                      </div>
                      )
                    : (
                      <div className='border-2 border-dashed border-neutral-200 rounded-lg h-[120px] flex items-center justify-center'>
                        <span className='text-[12px] text-neutral-400'>No creative uploaded</span>
                      </div>
                      )}
              </div>
            </div>
          </div>

          {isEditable && (
            <div className='flex items-center justify-end gap-3 mt-5'>
              <Button variant='outline' type='button' onClick={() => router.push(`/campaigns/${id}`)}>
                Cancel
              </Button>
              <Button type='submit' loading={isSubmitting} disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Update Campaign'}
              </Button>
            </div>
          )}

          {!isEditable && (
            <div className='flex items-center justify-end mt-5'>
              <Button variant='outline' type='button' onClick={() => router.push(`/campaigns/${id}`)}>
                Back
              </Button>
            </div>
          )}
        </form>

        {toast && <Toast {...toast} onDismiss={dismissToast} />}
      </div>
    </AppLayout>
  )
}
