'use client'

import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import useAuthStore from '@/stores/authStore'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import FilterBar, { StatusTabs, FilterSelect } from '@/components/ui/FilterBar'
import DataTable from '@/components/ui/DataTable'
import StatusBadge from '@/components/ui/StatusBadge'
import Pagination from '@/components/ui/Pagination'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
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

function formatDate (dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

const columns = [
  {
    header: 'Ad Creative',
    key: 'ads_campaign_name',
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
          <div className="font-semibold text-neutral-800 text-[13px]">{row.ads_campaign_name}</div>
          <div className="text-[11px] text-neutral-400 font-mono">{row.code || row.id}</div>
        </div>
      </div>
    )
  },
  {
    header: 'Category',
    key: 'adsCategory',
    render: (row) => (
      <span className="text-[12.5px] text-neutral-700">{row.adsCategory?.name || '—'}</span>
    )
  },
  {
    header: 'Placement',
    key: 'adsCategoryLocation',
    render: (row) => {
      const name = row.adsCategoryLocation?.name
      return name
        ? <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-100 text-purple-700">{name}</span>
        : <span className="text-[12px] text-neutral-400">—</span>
    }
  },
  {
    header: 'Duration',
    key: 'start_date',
    render: (row) => (
      <div>
        <div className="text-[12px] text-neutral-600">{formatDate(row.start_date)}</div>
        <div className="text-[11px] text-neutral-400">{row.end_date ? `to ${formatDate(row.end_date)}` : ''}</div>
      </div>
    )
  },
  {
    header: 'Status',
    key: 'status',
    render: (row) => <StatusBadge status={row.status} />
  },
]

export default function AdsPage () {
  const router = useRouter()
  const { permissions } = useAuthStore()
  const canCreate = permissions.includes('ads.create')
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))

  const { data, meta, isLoading } = useList(ENDPOINTS.ads.list, {
    params: {
      page,
      include: 'adsCategory,adsCategoryLocation',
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
    { label: 'Active', value: 'running' },
    { label: 'Pending', value: 'for_review' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'Expired', value: 'expired' },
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
        {canCreate && (
          <Button variant="action" icon={<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>} onClick={() => router.push('/ads/create')}>
            Create Ad
          </Button>
        )}
      </PageHeader>

      <KPIStrip items={kpis} />

      <FilterBar
        searchPlaceholder="Search ads..."
        value={search}
        onSearch={(v) => { setSearch(v || null); setPage(null) }}
      >
        <StatusTabs tabs={statusTabs} active={activeTab} onChange={handleTabChange} />
      </FilterBar>

      <DataTable
        columns={columns}
        rows={data}
        loading={isLoading}
        onRowClick={(row) => router.push(`/ads/${row.id}`)}
        emptyState={
          <EmptyState
            title="No ads found"
            description={search || activeTab !== 'all' ? 'Try adjusting your search or filters.' : 'Get started by creating your first ad.'}
            action={
              search || activeTab !== 'all'
                ? <Button variant="ghost" onClick={() => { setSearch(null); setActiveTab(null); setPage(null) }}>Clear Filters</Button>
                : canCreate ? <Button variant="action" icon={<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>} onClick={() => router.push('/ads/create')}>Create Ad</Button> : null
            }
          />
        }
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
