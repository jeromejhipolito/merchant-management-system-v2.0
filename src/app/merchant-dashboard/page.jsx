'use client'

import PageHeader from '@/components/ui/PageHeader'
import KPICardEnhanced from '@/components/ui/KPICardEnhanced'
import CalendarWidget from '@/components/ui/CalendarWidget'
import useMerchantDashboard from '@/hooks/useMerchantDashboard'
import useAuthStore from '@/stores/authStore'

export default function MerchantDashboardPage () {
  const { user } = useAuthStore()
  const { stats, calendarEvents, isLoading } = useMerchantDashboard()

  const couponStats = stats?.coupon_statistics ?? {}
  const adsStats = stats?.ads_statistics ?? {}
  const performanceMetrics = stats?.performance_metrics ?? {}

  const events = calendarEvents
  const displayName = user?.first_name || user?.name?.split(' ')[0] || 'Merchant'

  const kpis = [
    {
      label: 'Active Coupons',
      value: couponStats.total_active_coupons ?? '--',
      trend: { value: `${couponStats.total_for_approval_coupons ?? 0} for review`, direction: 'up' },
      sparklineData: couponStats.sparkline ?? [],
      color: 'brand',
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
    {
      label: 'Coupons Redeemed',
      value: performanceMetrics.total_coupons_redeemed ?? '--',
      trend: { value: `${performanceMetrics.redemption_rate_percentage ?? 0}% rate`, direction: 'up' },
      sparklineData: performanceMetrics.redemption_sparkline ?? [],
      color: 'amber',
      icon: <><line x1='12' y1='1' x2='12' y2='23' /><path d='M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' /></>
    },
    {
      label: 'Active Promotions',
      value: performanceMetrics.active_promotions_count ?? couponStats.total_active_coupons ?? '--',
      trend: { value: `${couponStats.total_scheduled_coupons ?? 0} scheduled`, direction: 'up' },
      sparklineData: performanceMetrics.promotions_sparkline ?? [],
      color: 'blue',
      icon: <polygon points='12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2' />
    },
  ]

  return (
    <div className='p-6 max-w-full overflow-hidden'>
      <PageHeader
        title={`Welcome back, ${displayName}`}
        subtitle={new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      />

      <div className='grid grid-cols-4 gap-4 mb-6 max-lg:grid-cols-2 max-sm:grid-cols-1'>
        {kpis.map((kpi, i) => (
          <KPICardEnhanced key={i} {...kpi} />
        ))}
      </div>

      <div className='bg-white rounded-xl border border-neutral-200 p-5'>
        <div className='text-[14px] font-bold text-neutral-900 mb-4'>Calendar</div>
        <CalendarWidget events={events} />
      </div>
    </div>
  )
}
