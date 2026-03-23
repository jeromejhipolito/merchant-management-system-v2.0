'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import LineChart from '@/components/charts/LineChart'
import AppLayout from '@/components/layout/AppLayout'
import CampaignPreview from '@/components/campaigns/CampaignPreview'
import StatusTimeline from '@/components/campaigns/StatusTimeline'
import ActivityTimeline from '@/components/ui/ActivityTimeline'
import useCampaignDetail from '@/hooks/useCampaignDetail'
import useToast from '@/hooks/useToast'

function sanitizeError (msg) {
  return (msg || '').replace(/[A-Z]:\\[^\s]+/g, '[server]').replace(/\/[a-z]+\/[^\s]+\.(php|json)/gi, '[server]')
}

export default function CampaignDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { campaign: apiCampaign, media, timeSeries, isLoading, isProcessing, error, destroy, publish, unpublish, sync } = useCampaignDetail(id)
  const { toast, showToast, dismissToast } = useToast()
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [unpublishOpen, setUnpublishOpen] = useState(false)

  const campaignName = apiCampaign?.attributes?.campaign_name || apiCampaign?.campaign_name
  useEffect(() => {
    if (campaignName) document.title = `${campaignName} - Campaigns - B-Ticket`
  }, [campaignName])

  if (isLoading) return <AppLayout breadcrumbs={['Operations', 'Campaigns']}><PageSkeleton /></AppLayout>
  if (!apiCampaign) return <AppLayout breadcrumbs={['Operations', 'Campaigns']}><div className='p-6 text-center text-[13px] text-neutral-400'>Campaign not found.</div></AppLayout>

  const attrs = apiCampaign?.attributes || apiCampaign
  const chartData = timeSeries || []

  const isEditable = attrs.status === 'ready_for_publish'
  const isDeletable = ['ready_for_publish', 'paused', 'cancelled'].includes(attrs.status)
  const canPublish = attrs.status === 'ready_for_publish'
  const canUnpublish = ['scheduled', 'active'].includes(attrs.status)
  const showPerformance = ['active', 'completed'].includes(attrs.status) && chartData.length > 0

  async function handleDelete () {
    try {
      await destroy()
      showToast({ title: 'Campaign deleted', description: `${attrs.campaign_name} has been removed` })
      setDeleteOpen(false)
      router.push('/campaigns')
    } catch (err) {
      showToast({ title: 'Error', description: sanitizeError(err?.response?.data?.message || err.message), variant: 'error' })
      setDeleteOpen(false)
    }
  }

  async function handlePublish () {
    try {
      await publish()
      showToast({ title: 'Campaign published', description: `${attrs.campaign_name} is now live or scheduled` })
      setPublishOpen(false)
    } catch (err) {
      showToast({ title: 'Error', description: sanitizeError(err?.response?.data?.message || err.message), variant: 'error' })
      setPublishOpen(false)
    }
  }

  async function handleSync () {
    try {
      await sync()
      showToast({ title: 'Campaign synced', description: `${attrs.campaign_name} has been synced to mobile app` })
    } catch (err) {
      showToast({ title: 'Error', description: sanitizeError(err?.response?.data?.message || err.message), variant: 'error' })
    }
  }

  async function handleUnpublish () {
    try {
      await unpublish()
      showToast({ title: 'Campaign unpublished', description: `${attrs.campaign_name} reverted to ready` })
      setUnpublishOpen(false)
    } catch (err) {
      showToast({ title: 'Error', description: sanitizeError(err?.response?.data?.message || err.message), variant: 'error' })
      setUnpublishOpen(false)
    }
  }

  return (
    <AppLayout breadcrumbs={['Operations', 'Campaigns', attrs.campaign_name]}>
      <div className='p-6 space-y-5'>
        <PageHeader
          title={attrs.campaign_name}
          subtitle={`${attrs.start_date} → ${attrs.end_date}`}
          backHref='/campaigns'
        >
          <StatusBadge status={attrs.status} />
          {canPublish && (
            <Button variant='action' onClick={() => setPublishOpen(true)} loading={isProcessing} icon={
              <><polygon points='5 3 19 12 5 21 5 3' /></>
            }>
              Publish
            </Button>
          )}
          {canUnpublish && (
            <Button variant='outline' onClick={() => setUnpublishOpen(true)} loading={isProcessing}>
              Unpublish
            </Button>
          )}
          {canUnpublish && (
            <Button variant='outline' onClick={handleSync} loading={isProcessing}>
              Sync
            </Button>
          )}
          {isEditable && (
            <Button variant='outline' onClick={() => router.push(`/campaigns/${id}/edit`)}>Edit</Button>
          )}
          {isDeletable && (
            <Button variant='outline' className='text-error border-error/30 hover:bg-error-light' onClick={() => setDeleteOpen(true)} loading={isProcessing} aria-label='Delete campaign' icon={
              <><polyline points='3 6 5 6 21 6' /><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2' /></>
            } />
          )}
        </PageHeader>

        <StatusTimeline
          status={attrs.status}
          createdAt={attrs.created_at ? new Date(attrs.created_at).toISOString().split('T')[0] : null}
          startDate={attrs.start_date}
          endDate={attrs.end_date}
        />

        <div className='grid grid-cols-3 gap-5 max-lg:grid-cols-1'>
          <div className='col-span-2 space-y-5'>
            {showPerformance && (
              <div className='bg-white rounded-xl border border-neutral-200 p-5'>
                <div className='text-[14px] font-bold text-neutral-900 mb-1'>Performance</div>
                <div className='text-[11px] text-neutral-400 mb-4'>Impressions over campaign period</div>
                <LineChart
                  data={chartData}
                  xKey='date'
                  yKey='impressions'
                  color='#6366f1'
                  height={200}
                />
              </div>
            )}

            <CampaignPreview media={media} campaignName={attrs.campaign_name} />
          </div>

          <div className='space-y-4'>
            <div className='bg-white rounded-xl border border-neutral-200 p-5'>
              <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Details</div>
              <div className='space-y-2.5 text-[13px]'>
                <div className='flex justify-between'>
                  <span className='text-neutral-500'>Status</span>
                  <StatusBadge status={attrs.status} />
                </div>
                <div className='flex justify-between'>
                  <span className='text-neutral-500'>Type</span>
                  <span className='font-semibold'>{attrs.campaign_type_label || attrs.campaign_type}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-neutral-500'>Start</span>
                  <span className='font-semibold'>{attrs.start_date}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-neutral-500'>End</span>
                  <span className='font-semibold'>{attrs.end_date}</span>
                </div>
                {attrs.target_url && (
                  <div className='flex justify-between'>
                    <span className='text-neutral-500'>Target URL</span>
                    <a
                      href={attrs.target_url}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='font-semibold text-brand-600 truncate max-w-[150px]'
                      title={attrs.target_url}
                    >
                      {attrs.target_url}
                    </a>
                  </div>
                )}
                {attrs.created_at && (
                  <div className='flex justify-between'>
                    <span className='text-neutral-500'>Created</span>
                    <span className='font-semibold text-[12px]'>{new Date(attrs.created_at).toISOString().split('T')[0]}</span>
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className='bg-error-light border border-error/20 rounded-xl px-4 py-3 text-[12px] text-error'>{error}</div>
            )}

            <ActivityTimeline modelType='campaign' modelId={id} maxItems={10} />
          </div>
        </div>

        <Modal
          open={deleteOpen}
          variant='delete'
          title='Delete Campaign?'
          message={<span>Are you sure you want to delete <strong>{attrs.campaign_name}</strong>? This action cannot be undone.</span>}
          consequences={[
            'Campaign will be permanently removed',
            'Any synced data in the mobile app will be affected',
          ]}
          confirmText={attrs.uuid}
          onClose={() => setDeleteOpen(false)}
          onConfirm={handleDelete}
          isLoading={isProcessing}
        />

        <Modal
          open={publishOpen}
          variant='confirm'
          title='Publish Campaign?'
          message={<span>Publishing <strong>{attrs.campaign_name}</strong> will make it live or schedule it based on the start date. This will sync to the mobile app.</span>}
          onClose={() => setPublishOpen(false)}
          onConfirm={handlePublish}
          isLoading={isProcessing}
          confirmLabel='Publish'
        />

        <Modal
          open={unpublishOpen}
          variant='confirm'
          title='Unpublish Campaign?'
          confirmColor='amber'
          message={<span>Unpublishing <strong>{attrs.campaign_name}</strong> will revert it to &quot;Ready&quot; status. It will no longer be visible in the mobile app.</span>}
          onClose={() => setUnpublishOpen(false)}
          onConfirm={handleUnpublish}
          isLoading={isProcessing}
          confirmLabel='Unpublish'
        />

        {toast && <Toast {...toast} onDismiss={dismissToast} />}
      </div>
    </AppLayout>
  )
}
