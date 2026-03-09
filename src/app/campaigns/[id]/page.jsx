'use client'

import { useParams, useRouter } from 'next/navigation'
import PageHeader from '@/components/ui/PageHeader'
import PageSkeleton from '@/components/ui/PageSkeleton'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import LineChart from '@/components/charts/LineChart'
import useCampaignDetail from '@/hooks/useCampaignDetail'

export default function CampaignDetailPage () {
  const { id } = useParams()
  const router = useRouter()
  const { campaign: apiCampaign, timeSeries, isLoading, isProcessing, error, publish, unpublish } = useCampaignDetail(id)

  if (isLoading) return <PageSkeleton />
  if (!apiCampaign) return <div className='p-6 text-center text-[13px] text-neutral-400'>Campaign not found.</div>

  const attrs = apiCampaign?.attributes || apiCampaign
  const chartData = timeSeries || []

  return (
    <div className='p-6'>
      <PageHeader
        title={attrs.campaign_name}
        subtitle={`${attrs.start_date} → ${attrs.end_date}`}
        backHref='/campaigns'
      >
        <StatusBadge status={attrs.status} />
        {attrs.status === 'active' ? (
          <Button variant='outline' onClick={unpublish} loading={isProcessing}>Pause</Button>
        ) : (
          <Button onClick={publish} loading={isProcessing}>Publish</Button>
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
    </div>
  )
}
