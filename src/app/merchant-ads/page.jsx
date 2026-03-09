'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import AppLayout from '@/components/layout/AppLayout'
import KPIStrip from '@/components/ui/KPIStrip'
import Button from '@/components/ui/Button'
import StatusBadge from '@/components/ui/StatusBadge'
import useList from '@/hooks/useList'
import { ENDPOINTS } from '@/lib/endpoints'

const FILTER_TABS = ['All', 'Active', 'Pending', 'Rejected', 'Expired']

export default function MerchantAdsPage () {
  const router = useRouter()
  const [activeFilter, setActiveFilter] = useState('All')
  const { data: apiData, meta, isLoading } = useList(ENDPOINTS.merchantPortal.ads)

  const kpiItems = [
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M3 11l19-9-9 19-2-8-8-2z'/></svg>,
      iconBg: 'bg-brand-50',
      iconColor: 'text-brand-600',
      label: 'My Ads',
      value: String(meta?.total ?? apiData.length),
      sub: 'Total campaigns',
    },
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='20 6 9 17 4 12'/></svg>,
      iconBg: 'bg-[#DCFCE7]',
      iconColor: 'text-[#16A34A]',
      label: 'Active',
      value: String(meta?.statistics?.active ?? apiData.filter(a => (a.status ?? '') === 'active').length),
      sub: 'Currently running',
    },
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'/><circle cx='12' cy='12' r='3'/></svg>,
      iconBg: 'bg-[#DBEAFE]',
      iconColor: 'text-[#3B82F6]',
      label: 'Total Impressions',
      value: meta?.statistics?.total_impressions ?? '—',
      sub: 'This month',
    },
    {
      icon: <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='22 12 18 12 15 21 9 3 6 12 2 12'/></svg>,
      iconBg: 'bg-[#FEF3C7]',
      iconColor: 'text-[#F59E0B]',
      label: 'Avg CTR',
      value: meta?.statistics?.avg_ctr ?? '—',
      sub: 'Click-through rate',
    },
  ]

  const filtered = activeFilter === 'All'
    ? apiData
    : apiData.filter((ad) => (ad.status ?? '').toLowerCase() === activeFilter.toLowerCase())

  return (
    <AppLayout breadcrumbs={['Merchant Portal', 'My Ads']}>
      <div className='pb-4'>
        {/* Page header */}
        <div className='flex items-center justify-between mb-6'>
          <div>
            <h1 className='font-display text-[24px] font-bold text-neutral-900 mb-0.5'>My Advertisements</h1>
            <p className='text-[14px] text-neutral-500'>Manage your ad campaigns and promotions</p>
          </div>
          <Button variant='action' onClick={() => router.push('/ads/create')} icon={<svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' strokeLinecap='round' strokeLinejoin='round'><line x1='12' y1='5' x2='12' y2='19'/><line x1='5' y1='12' x2='19' y2='12'/></svg>}>
            Create Ad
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
            <input type='text' placeholder='Search ads...' className='w-full h-9 pl-9 pr-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400' />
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
          <select className='h-9 px-3 text-[13px] bg-white border border-neutral-200 rounded-lg text-neutral-700 focus:outline-none focus:border-brand-400'>
            <option>All Placements</option>
            <option>Banner</option>
            <option>Featured</option>
            <option>Sidebar</option>
          </select>
        </div>

        {/* Table */}
        <div className='bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden'>
          <div className='flex items-center justify-between px-5 py-3.5 border-b border-neutral-200'>
            <span className='font-display text-[14px] font-semibold text-neutral-900'>Ad Campaigns</span>
            <span className='text-[12px] text-neutral-500'>Showing {filtered.length} ad{filtered.length !== 1 ? 's' : ''}</span>
          </div>
          <div className='overflow-x-auto'>
            <table className='w-full border-collapse'>
              <thead>
                <tr className='bg-neutral-50'>
                  {['Ad', 'Placement', 'Budget / Spent', 'Impressions', 'Clicks', 'CTR', 'Status', ''].map((h) => (
                    <th key={h} className={`text-[11px] font-semibold uppercase tracking-[0.5px] text-neutral-500 py-2.5 px-4 border-b border-neutral-200 ${h === '' ? 'text-right' : 'text-left'}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && !isLoading ? (
                  <tr>
                    <td colSpan={8} className='text-center py-10 text-[13px] text-neutral-400'>No ads found</td>
                  </tr>
                ) : (
                  filtered.map((ad) => {
                    const spentPct = ad.budget && ad.spent
                      ? Math.round((parseFloat(String(ad.spent).replace(/[^0-9.]/g, '')) / parseFloat(String(ad.budget).replace(/[^0-9.]/g, ''))) * 100)
                      : ad.spent_pct ?? ad.spentPct ?? 0
                    return (
                      <tr key={ad.id ?? ad.name} className='hover:bg-neutral-50'>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <div className='flex items-center gap-3'>
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${ad.thumb_bg ?? ad.thumbBg ?? 'bg-neutral-100'} ${ad.thumb_color ?? ad.thumbColor ?? 'text-neutral-400'}`}>
                              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round'><rect x='3' y='3' width='18' height='18' rx='2'/><path d='m3 9 9-6 9 6'/><path d='M9 22V12h6v10'/></svg>
                            </div>
                            <div>
                              <div className='text-[13px] font-semibold text-neutral-900'>{ad.name ?? ad.title}</div>
                              <div className='text-[11px] text-neutral-500'>{ad.desc ?? ad.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${ad.placement_class ?? ad.placementClass ?? 'bg-neutral-100 text-neutral-600'}`}>{ad.placement}</span>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <div className='text-[12px]'>
                            <div className='flex items-baseline gap-1 mb-1'>
                              <span className='font-semibold text-neutral-900'>{ad.spent}</span>
                              <span className='text-neutral-400'>/ {ad.budget}</span>
                            </div>
                            <div className='h-1.5 w-[100px] bg-neutral-100 rounded-full'>
                              <div className='h-1.5 rounded-full bg-gradient-to-r from-[#4FA968] to-[#3FB896]' style={{ width: `${Math.min(spentPct, 100)}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <div className='text-[13px] font-semibold text-neutral-900'>{ad.impressions ?? '—'}</div>
                          <div className='text-[11px] text-neutral-400'>impressions</div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <div className='text-[13px] font-semibold text-neutral-900'>{ad.clicks ?? '—'}</div>
                          <div className='text-[11px] text-neutral-400'>clicks</div>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <span className='text-[13px] font-bold text-neutral-700'>{ad.ctr ?? '—'}</span>
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100'>
                          <StatusBadge status={ad.status} />
                        </td>
                        <td className='py-3 px-4 border-b border-neutral-100 text-right'>
                          <div className='flex items-center justify-end gap-1.5'>
                            <button className='px-2.5 py-1.5 text-[11px] font-semibold text-neutral-600 border border-neutral-200 rounded-md bg-transparent hover:bg-neutral-100'>View Stats</button>
                            <button className='w-7 h-7 flex items-center justify-center text-neutral-500 border border-neutral-200 rounded-md hover:bg-neutral-100'>
                              <svg width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d='M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7'/><path d='M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z'/></svg>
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
