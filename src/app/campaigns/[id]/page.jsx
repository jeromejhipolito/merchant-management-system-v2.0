'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import LineChart from '@/components/charts/LineChart'
import AppLayout from '@/components/layout/AppLayout'
import useCampaignDetail from '@/hooks/useCampaignDetail'
import useToast from '@/hooks/useToast'

export default function CampaignDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { campaign: apiCampaign, timeSeries, isLoading, isProcessing, error, destroy } = useCampaignDetail(id)
  const { toast, showToast, dismissToast } = useToast()
  const [deleteOpen, setDeleteOpen] = useState(false)

  if (isLoading) return <AppLayout breadcrumbs={['Content', 'Campaigns']}><PageSkeleton /></AppLayout>
  if (!apiCampaign) return <AppLayout breadcrumbs={['Content', 'Campaigns']}><div className='p-6 text-center text-[13px] text-neutral-400'>Campaign not found.</div></AppLayout>

  const attrs = apiCampaign?.attributes || apiCampaign
  const chartData = timeSeries || []
  const isEditable = ['draft', 'active', 'scheduled'].includes(attrs.status)
  const isDeletable = ['draft', 'active', 'scheduled', 'paused', 'cancelled'].includes(attrs.status)

  async function handleDelete () {
    try {
      await destroy()
      showToast({ title: 'Campaign deleted', description: `${attrs.campaign_name} has been removed` })
      setDeleteOpen(false)
      router.push('/campaigns')
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || 'Failed to delete campaign'
      showToast({ title: 'Error', description: msg.replace(/[A-Z]:\\[^\s]+/g, '[server]').replace(/\/[a-z]+\/[^\s]+\.(php|json)/gi, '[server]'), variant: 'error' })
      setDeleteOpen(false)
    }
  }

  return (
    <AppLayout breadcrumbs={['Content', 'Campaigns', attrs.campaign_name]}>
      <div className='p-6'>
        <PageHeader
          title={attrs.campaign_name}
          subtitle={`${attrs.start_date} → ${attrs.end_date}`}
          backHref='/campaigns'
        >
        <StatusBadge status={attrs.status} />
        {isEditable && (
          <Button variant='outline' onClick={() => router.push(`/campaigns/${id}/edit`)}>Edit</Button>
        )}
        {isDeletable && (
          <Button variant='outline' className='text-error border-error/30 hover:bg-error-light' onClick={() => setDeleteOpen(true)} loading={isProcessing}>
            Delete
          </Button>
        )}
      </PageHeader>

      <div className='grid grid-cols-3 gap-5 max-lg:grid-cols-1'>
        <div className='col-span-2 bg-white rounded-xl border border-neutral-200 p-5'>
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

        <div className='space-y-4'>
          <div className='bg-white rounded-xl border border-neutral-200 p-5'>
            <div className='text-[13px] font-semibold text-neutral-500 uppercase tracking-wide mb-3'>Details</div>
            <div className='space-y-2 text-[13px]'>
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
            </div>
          </div>

          {error && (
            <div className='bg-error-light border border-error/20 rounded-xl px-4 py-3 text-[12px] text-error'>{error}</div>
          )}
        </div>
      </div>

      <Modal
        open={deleteOpen}
        variant='delete'
        title='Delete Campaign?'
        message={<span>Are you sure you want to delete <strong>{attrs.campaign_name}</strong>? This action cannot be undone.</span>}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        isLoading={isProcessing}
      />

      {toast && <Toast {...toast} onDismiss={dismissToast} />}
      </div>
    </AppLayout>
  )
}
