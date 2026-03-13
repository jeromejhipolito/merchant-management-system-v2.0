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
import useToast from '@/hooks/useToast'
import useCampaignDetail from '@/hooks/useCampaignDetail'

export default function EditCampaignPage () {
  const { id } = useParams()
  const router = useRouter()
  const hasAccess = usePermissionGuard('campaign.update')

  const { campaign, isLoading, update, error: detailError } = useCampaignDetail(id)
  const { toast, showToast, dismissToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isActivating, setIsActivating] = useState(false)

  const attrs = campaign?.attributes || campaign || {}
  const isDraft = attrs.status === 'draft'
  const isEditable = ['draft', 'active', 'scheduled'].includes(attrs.status)

  const { register, handleSubmit, reset, setError: setFieldError, formState: { errors } } = useForm({
    defaultValues: {
      campaign_name: '',
      campaign_type: 'image_banner',
      target_url: '',
      start_date: '',
      end_date: '',
    }
  })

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
      await update(data)
      showToast({ title: 'Campaign updated', description: 'Changes saved successfully' })
      router.push(`/campaigns/${id}`)
    } catch (err) {
      if (err.errors && typeof err.errors === 'object') {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { type: 'server', message: Array.isArray(messages) ? messages[0] : messages })
        })
      } else {
        const msg = err?.response?.data?.message || err.message || 'Failed to update campaign'
        showToast({ title: 'Error', description: msg.replace(/[A-Z]:\\[^\s]+/g, '[server]').replace(/\/[a-z]+\/[^\s]+\.(php|json)/gi, '[server]'), variant: 'error' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function onActivate (data) {
    setIsActivating(true)
    try {
      await update({ ...data, status: 'active' })
      showToast({ title: 'Campaign activated', description: 'Campaign is now live and synced' })
      router.push(`/campaigns/${id}`)
    } catch (err) {
      if (err.errors && typeof err.errors === 'object') {
        Object.entries(err.errors).forEach(([field, messages]) => {
          setFieldError(field, { type: 'server', message: Array.isArray(messages) ? messages[0] : messages })
        })
      } else {
        const msg = err?.response?.data?.message || err.message || 'Failed to activate campaign'
        showToast({ title: 'Error', description: msg.replace(/[A-Z]:\\[^\s]+/g, '[server]').replace(/\/[a-z]+\/[^\s]+\.(php|json)/gi, '[server]'), variant: 'error' })
      }
    } finally {
      setIsActivating(false)
    }
  }

  if (isLoading) return <AppLayout breadcrumbs={['Content', 'Campaigns', 'Edit']}><PageSkeleton /></AppLayout>

  if (!hasAccess) return null

  if (!campaign) {
    return (
      <AppLayout breadcrumbs={['Content', 'Campaigns', 'Edit']}>
        <div className='p-6 text-center text-[13px] text-neutral-400'>Campaign not found.</div>
      </AppLayout>
    )
  }

  return (
    <AppLayout breadcrumbs={['Content', 'Campaigns', 'Edit']}>
      <div className='p-6'>
        <PageHeader
          title='Edit Campaign'
          subtitle={attrs.campaign_name}
          backHref={`/campaigns/${id}`}
        />

      <div className='max-w-2xl mx-auto'>
        {!isEditable && (
          <div className='bg-warning-light border border-warning/20 rounded-lg px-4 py-3 text-[12px] text-warning-dark mb-4'>
            This campaign is <strong>{attrs.status}</strong> and cannot be edited.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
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

            {(detailError) && (
              <div className='bg-error-light border border-error/20 rounded-lg px-3 py-2 text-[12px] text-error'>
                {detailError}
              </div>
            )}

            {isEditable && (
              <div className='flex items-center justify-end gap-3 pt-4 border-t border-neutral-100'>
                <Button variant='outline' type='button' onClick={() => router.push(`/campaigns/${id}`)}>
                  Cancel
                </Button>
                {isDraft && (
                  <Button variant='ghost' type='button' loading={isActivating} disabled={isSubmitting || isActivating} onClick={handleSubmit(onActivate)}>
                    {isActivating ? 'Activating...' : 'Activate Campaign'}
                  </Button>
                )}
                <Button type='submit' loading={isSubmitting} disabled={isSubmitting || isActivating}>
                  {isSubmitting ? 'Saving...' : isDraft ? 'Update Draft' : 'Update Campaign'}
                </Button>
              </div>
            )}

            {!isEditable && (
              <div className='flex items-center justify-end pt-4 border-t border-neutral-100'>
                <Button variant='outline' type='button' onClick={() => router.push(`/campaigns/${id}`)}>
                  Back
                </Button>
              </div>
            )}
          </div>
        </form>
      </div>

      {toast && <Toast {...toast} onDismiss={dismissToast} />}
      </div>
    </AppLayout>
  )
}
