'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import KPIStrip from '@/components/ui/KPIStrip'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import useList from '@/hooks/useList'
import { ENDPOINTS } from '@/lib/endpoints'

const FILTER_TABS = ['All', 'Active', 'Scheduled', 'Expired', 'Draft']

export default function MerchantCouponsPage () {
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState('All')
  const { data: apiData, meta, isLoading } = useList(ENDPOINTS.merchantPortal.promotions)

  const kpiItems = [
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z'/><line x1='7' y1='7' x2='7.01' y2='7'/></svg>,
      iconBg: 'bg-brand-50',
      iconColor: 'text-brand-600',
      label: 'My Coupons',
      value: String(meta?.total ?? apiData.length),
      sub: 'Total created',
    },
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>,
      iconBg: 'bg-[#DCFCE7]',
      iconColor: 'text-[#16A34A]',
      label: 'Active',
      value: String(meta?.statistics?.active ?? apiData.filter(c => (c.status ?? '') === 'active').length),
      sub: 'Currently running',
    },
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M3 3h18v4H3zM3 10h18v4H3zM3 17h10v4H3z'/></svg>,
      iconBg: 'bg-[#E8F5EC]',
      iconColor: 'text-[#4FA968]',
      label: 'Redeemed This Month',
      value: meta?.statistics?.redeemed_this_month ?? '—',
      sub: meta?.statistics?.redemption_trend ?? '',
    },
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1='12' y1='1' x2='12' y2='23'/><path d='M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6'/></svg>,
      iconBg: 'bg-[#FEF3C7]',
      iconColor: 'text-[#F59E0B]',
      label: 'Revenue from Coupons',
      value: meta?.statistics?.revenue ?? '—',
      sub: 'This month',
    },
  ]

  const filtered = activeFilter === 'All'
    ? apiData
    : apiData.filter((c) => (c.status ?? '').toLowerCase() === activeFilter.toLowerCase())

  return (
    <AppLayout breadcrumbs={['Merchant Portal', 'My Coupons']}>
      <div className='pb-4'>
        {/* Page header */}
        <div className='flex items-center justify-between mb-6'>
          <div>
            <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-0.5'>My Coupons</h1>
            <p className='text-[14px] text-neutral-500'>Manage your promotional coupons and discounts</p>
          </div>
          <Button variant='action' onClick={() => router.push('/coupons/create')} icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>}>
            Create Coupon
          </Button>
        </div>

        {/* KPI Strip */}
        <KPIStrip items={kpiItems} />

        {/* Filters */}
        <div className='flex items-center gap-3 mb-4 mt-6 flex-wrap'>
          <div className='flex-1 max-w-[280px] relative'>
            <div className='absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400'>
              <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><circle cx='11' cy='11' r='8'/><path d='m21 21-4.35-4.35'/></svg>
            </div>
            <input type='text' placeholder='Search coupons...' className='w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400' />
          </div>
          <div className='flex items-center gap-1 bg-white border border-neutral-200 rounded-lg p-1'>
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-[12px] font-semibold transition-all ${tab === activeFilter ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className='bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden'>
          <div className='flex items-center justify-between px-5 py-3.5 border-b border-neutral-200'>
            <span className='font-display text-[14px] font-semibold text-neutral-900'>Coupon List</span>
            <span className='text-[12px] text-neutral-500'>Showing {filtered.length} coupon{filtered.length !== 1 ? 's' : ''}</span>
          </div>
          <div className='overflow-x-auto'>
            <table className='w-full border-collapse'>
              <thead>
                <tr className='bg-neutral-50'>
                  {['Coupon', 'Discount', 'Type', 'Usage', 'Valid Period', 'Status', ''].map((h) => (
                    <th key={h} className={`text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 py-2.5 px-4 border-b border-neutral-200 ${h === '' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && !isLoading ? (
                  <tr>
                    <td colSpan={7} className='text-center py-10 text-[13px] text-neutral-400'>No coupons found</td>
                  </tr>
                ) : (
                  filtered.map((c) => {
                    const usedCount = c.used_count ?? c.usedCount ?? 0
                    const limit = c.usage_limit ?? c.limit ?? null
                    const usedPct = limit && limit !== 'unlimited'
                      ? Math.round((Number(usedCount) / Number(limit)) * 100)
                      : (c.used_pct ?? c.usedPct ?? null)
                    return (
                      <tr key={c.id ?? c.code} className='hover:bg-neutral-50'>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <div className='font-mono text-[13px] font-bold text-neutral-900 tracking-[1px]'>{c.coupon_code ?? c.code}</div>
                          <div className='text-[12px] text-neutral-500 mt-0.5'>{c.title ?? c.name}</div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <div className='text-[15px] font-bold text-neutral-900'>{c.discount_value ?? c.discount}</div>
                          <div className='text-[11px] text-neutral-500'>{c.discount_type ?? c.discountType}</div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${c.type_class ?? c.typeClass ?? 'bg-neutral-100 text-neutral-600'}`}>{c.type}</span>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100 min-w-[140px]'>
                          <div className='flex items-center justify-between text-[11px] font-semibold mb-1'>
                            <span className='text-neutral-700'>{usedCount} / {limit ?? 'unlimited'}</span>
                            {usedPct !== null && <span className='text-[#4FA968]'>{usedPct}%</span>}
                          </div>
                          <div className='h-1.5 bg-neutral-100 rounded-full'>
                            {usedPct !== null && <div className='h-1.5 rounded-full bg-gradient-to-r from-[#4FA968] to-[#3FB896]' style={{ width: `${Math.min(usedPct, 100)}%` }} />}
                          </div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <div className='text-[12px] text-neutral-700'>{c.date_range ?? c.dateRange}</div>
                          <div className={`text-[11px] mt-0.5 font-medium ${c.date_end_color ?? c.dateEndColor ?? 'text-neutral-500'}`}>{c.date_end ?? c.dateEnd}</div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <StatusBadge status={c.status} />
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100 text-right'>
                          <div className='flex items-center justify-end gap-1.5'>
                            <button className='px-2.5 py-1.5 text-[11px] font-semibold text-neutral-600 border border-neutral-200 rounded-md bg-transparent hover:bg-neutral-100'>Edit</button>
                            <button className='w-7 h-7 flex items-center justify-center text-neutral-500 border border-neutral-200 rounded-md hover:bg-neutral-100'>
                              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><rect x='9' y='9' width='13' height='13' rx='2' ry='2'/><path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'/></svg>
                            </button>
                            <button className='w-7 h-7 flex items-center justify-center text-red-500 border border-red-200 rounded-md hover:bg-red-50'>
                              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='3 6 5 6 21 6'/><path d='M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2'/></svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
