'use client'

import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import FilterBar, { StatusTabs, FilterSelect } from '@/components/ui/FilterBar'
import DataTable from '@/components/ui/DataTable'
import StatusBadge from '@/components/ui/StatusBadge'
import Pagination from '@/components/ui/Pagination'
import Button from '@/components/ui/Button'
import useList from '@/hooks/useList'
import { ENDPOINTS } from '@/lib/endpoints'

const defaultKpis = [
  {
    label: 'Total Ads',
    value: '—',
    color: 'blue',
    icon: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  },
  {
    label: 'Active',
    value: '—',
    color: 'green',
    icon: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>
  },
  {
    label: 'Pending Review',
    value: '—',
    color: 'amber',
    icon: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>
  },
  {
    label: 'Avg CTR',
    value: '—',
    color: 'brand',
    icon: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  }
]

const placementColors = {
  Banner: 'bg-info-light text-blue-700',
  Featured: 'bg-purple-100 text-purple-700',
  Sidebar: 'bg-warning-light text-amber-700',
}

const ctrColors = {
  good: 'text-success font-bold',
  avg: 'text-warning font-bold',
  low: 'text-error font-bold',
}

function getCtrClass (ctr) {
  const val = parseFloat(ctr)
  if (val >= 3.5) return ctrColors.good
  if (val >= 2.0) return ctrColors.avg
  return ctrColors.low
}

const columns = [
  {
    header: 'Ad Creative',
    key: 'title',
    render: (row) => (
      <div className="flex items-center gap-2.5">
        <div className="w-12 h-[34px] rounded bg-neutral-200 flex-shrink-0 flex items-center justify-center overflow-hidden">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </div>
        <div>
          <div className="font-semibold text-neutral-800 text-[13px]">{row.title}</div>
          <div className="text-[11px] text-neutral-400 font-mono">{row.id}</div>
        </div>
      </div>
    )
  },
  {
    header: 'Merchant',
    key: 'merchant',
    render: (row) => <span className="text-[12.5px] text-neutral-700">{row.merchant}</span>
  },
  {
    header: 'Placement',
    key: 'placement',
    render: (row) => (
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${placementColors[row.placement] || 'bg-neutral-100 text-neutral-600'}`}>
        {row.placement}
      </span>
    )
  },
  {
    header: 'Duration',
    key: 'duration',
    render: (row) => (
      <div>
        <div className="text-[12px] text-neutral-600">{row.duration}</div>
        <div className={`text-[11px] ${row.durationSub === 'Ended' ? 'text-error' : 'text-neutral-400'}`}>{row.durationSub}</div>
      </div>
    )
  },
  {
    header: 'Impressions',
    key: 'impressions',
    render: (row) => (
      <div>
        <div className="font-mono text-[13px] font-semibold text-neutral-800">{row.impressions}</div>
        <div className="text-[10px] text-neutral-400">impressions</div>
      </div>
    )
  },
  {
    header: 'Clicks',
    key: 'clicks',
    render: (row) => (
      <div>
        <div className="font-mono text-[13px] font-semibold text-neutral-800">{row.clicks}</div>
        <div className="text-[10px] text-neutral-400">clicks</div>
      </div>
    )
  },
  {
    header: 'CTR',
    key: 'ctr',
    render: (row) => (
      row.ctr === '—'
        ? <span className="text-neutral-400 text-[12px]">—</span>
        : <span className={`text-[13px] ${getCtrClass(row.ctr)}`}>{row.ctr}</span>
    )
  },
  {
    header: 'Status',
    key: 'status',
    render: (row) => <StatusBadge status={row.status} />
  },
]

export default function AdsPage () {
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))

  const { data, meta, isLoading } = useList(ENDPOINTS.ads.list, {
    params: {
      page,
      'filter[q]': search || undefined,
      'filter[status]': activeTab !== 'all' ? activeTab : undefined
    }
  })

  const kpis = meta?.statistics
    ? [
        { ...defaultKpis[0], value: String(meta.statistics.total || meta.total || 0) },
        { ...defaultKpis[1], value: String(meta.statistics.active || 0) },
        { ...defaultKpis[2], value: String(meta.statistics.pending || 0) },
        { ...defaultKpis[3], value: meta.statistics.avg_ctr || '—' }
      ]
    : defaultKpis

  const statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'Expired', value: 'expired' },
  ]

  const placementOptions = [
    { label: 'All Placements', value: '' },
    { label: 'Banner', value: 'banner' },
    { label: 'Featured', value: 'featured' },
    { label: 'Sidebar', value: 'sidebar' },
  ]

  const merchantOptions = [
    { label: 'All Merchants', value: '' },
  ]

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setPage(null)
  }

  return (
    <AppLayout breadcrumbs={['Management', 'Ads & Promos']}>
      <PageHeader
        title="Ads Management"
        subtitle="Review and manage merchant advertisements"
      >
        <Button variant="action" icon={<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>} onClick={() => router.push('/ads/create')}>
          Create Ad
        </Button>
      </PageHeader>

      <KPIStrip items={kpis} />

      <FilterBar
        searchPlaceholder="Search ads..."
        onSearch={(v) => { setSearch(v || null); setPage(null) }}
        actions={
          <Button variant="ghost" icon={<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>}>
            Export
          </Button>
        }
      >
        <StatusTabs tabs={statusTabs} active={activeTab} onChange={handleTabChange} />
        <div className="w-px h-6 bg-neutral-200" />
        <FilterSelect options={placementOptions} defaultValue="" />
        <FilterSelect options={merchantOptions} defaultValue="" />
      </FilterBar>

      <DataTable
        columns={columns}
        rows={data}
        loading={isLoading}
      />

      <Pagination
        page={meta?.current_page || page}
        totalPages={meta?.last_page || 1}
        total={meta?.total || 0}
        perPage={meta?.per_page || 8}
        onChange={setPage}
      />
    </AppLayout>
  )
}
