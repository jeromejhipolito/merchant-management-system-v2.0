'use client'

import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPICardEnhanced from '@/components/ui/KPICardEnhanced'
import TimelineComponent from '@/components/ui/TimelineComponent'
import LineChart from '@/components/charts/LineChart'
import DonutChart from '@/components/charts/DonutChart'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useDashboard from '@/hooks/useDashboard'

const PRIORITY_COLORS = {
  high: 'bg-error-light text-error',
  medium: 'bg-warning-light text-warning',
  low: 'bg-info-light text-info',
}

function getGreeting () {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function DashboardPage () {
  const { stats, timeSeries, actionQueue, distribution, activityFeed, revenueTab, setRevenueTab, isLoading } = useDashboard()

  const merchantStats = stats?.merchant_statistics ?? {}
  const subscriberStats = stats?.subscriber_statistics ?? {}
  const couponStats = stats?.coupon_statistics ?? {}
  const adsStats = stats?.ads_statistics ?? {}

  const revenueData = timeSeries || []
  const queue = actionQueue.length ? actionQueue : []

  const kpis = [
    {
      label: 'Active Merchants',
      value: merchantStats.total_approved_merchants ?? '--',
      trend: { value: `${merchantStats.total_for_approval_merchants ?? 0} pending`, direction: 'up' },
      sparklineData: merchantStats.sparkline ?? [],
      color: 'brand',
      icon: <><path d='M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' /><polyline points='9 22 9 12 15 12 15 22' /></>
    },
    {
      label: 'Total Subscribers',
      value: subscriberStats.total_active_subscribers ?? '--',
      trend: { value: 'active', direction: 'up' },
      sparklineData: subscriberStats.sparkline ?? [],
      color: 'blue',
      icon: <><path d='M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2' /><circle cx='9' cy='7' r='4' /><path d='M23 21v-2a4 4 0 0 0-3-3.87' /><path d='M16 3.13a4 4 0 0 1 0 7.75' /></>
    },
    {
      label: 'Active Coupons',
      value: couponStats.total_active_coupons ?? '--',
      trend: { value: `${couponStats.total_for_approval_coupons ?? 0} for review`, direction: 'up' },
      sparklineData: couponStats.sparkline ?? [],
      color: 'amber',
      icon: <><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z' /><line x1='7' y1='7' x2='7.01' y2='7' /></>
    },
    {
      label: 'Active Ads',
      value: adsStats.total_active_ads ?? '--',
      trend: { value: `${adsStats.total_for_approval_ads ?? 0} for review`, direction: 'up' },
      sparklineData: adsStats.sparkline ?? [],
      color: 'green',
      icon: <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />
    },
  ]

  if (isLoading) return (
    <AppLayout breadcrumbs={['Overview', 'Dashboard']}>
      <PageSkeleton />
    </AppLayout>
  )

  return (
    <AppLayout breadcrumbs={['Dashboard']}>
      <PageHeader
        title='Dashboard'
        subtitle={`${getGreeting()} — ${new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
      />

      <div className='grid grid-cols-4 gap-4 mb-6 max-lg:grid-cols-2 max-sm:grid-cols-1' aria-live='polite'>
        {kpis.map((kpi, i) => (
          <KPICardEnhanced key={i} {...kpi} />
        ))}
      </div>

      <div className='grid grid-cols-3 gap-5 mb-5 max-lg:grid-cols-1'>
        <div className='col-span-2 bg-white rounded-xl border border-neutral-200 p-5'>
          <div className='flex items-center justify-between mb-1'>
            <div>
              <div className='text-[14px] font-bold text-neutral-900'>Merchant Registrations</div>
              <div className='text-[11px] text-neutral-400'>New merchant registrations over time</div>
            </div>
          </div>
          <LineChart
            data={revenueData}
            xKey='date'
            yKey='value'
            color='#6366f1'
            height={200}
            tabs={['D', 'W', 'M', 'Y']}
            activeTab={revenueTab}
            onTabChange={setRevenueTab}
          />
        </div>

        <div className='bg-white rounded-xl border border-neutral-200 p-5'>
          <div className='text-[14px] font-bold text-neutral-900 mb-1'>Merchant Distribution</div>
          <div className='text-[11px] text-neutral-400 mb-3'>By line of business</div>
          <DonutChart
            data={distribution}
            nameKey='name'
            valueKey='value'
            height={180}
          />
        </div>
      </div>

      <div className='grid grid-cols-3 gap-5 max-lg:grid-cols-1'>
        <div className='col-span-2 bg-white rounded-xl border border-neutral-200 p-5'>
          <div className='text-[14px] font-bold text-neutral-900 mb-4'>Action Queue</div>
          <div aria-live='polite'>
          {queue.length === 0 ? (
            <div className='text-center py-6 text-[13px] text-neutral-400'>All caught up!</div>
          ) : (
            <div className='space-y-2'>
              {queue.map((item, idx) => (
                <div key={item.type ?? idx} className='flex items-center justify-between p-3 bg-neutral-50 rounded-lg border border-neutral-100 hover:bg-neutral-100 transition-colors'>
                  <div className='flex items-center gap-3'>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${PRIORITY_COLORS[item.priority] ?? 'bg-neutral-100 text-neutral-600'}`}>
                      {item.priority}
                    </span>
                    <div>
                      <div className='text-[13px] font-semibold text-neutral-900'>{item.label}</div>
                      <div className='text-[11px] text-neutral-500'>{item.count} item{item.count !== 1 ? 's' : ''}</div>
                    </div>
                  </div>
                  <div className='text-[16px] font-bold text-neutral-700'>{item.count}</div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>

        <div className='bg-white rounded-xl border border-neutral-200 p-5'>
          <div className='text-[14px] font-bold text-neutral-900 mb-4'>Recent Activity</div>
          <div aria-live='polite'>
          <TimelineComponent items={activityFeed} maxItems={5} />
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
