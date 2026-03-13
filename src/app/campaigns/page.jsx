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
import ActionMenu from '@/components/ui/ActionMenu'
import Button from '@/components/ui/Button'
import useList from '@/hooks/useList'
import { ENDPOINTS } from '@/lib/endpoints'

const defaultKpis = [
  {
    label: 'Total Campaigns',
    value: '—',
    color: 'blue',
    icon: <path d="M3 11l19-9-9 19-2-8-8-2z" />
  },
  {
    label: 'Active Now',
    value: '—',
    color: 'green',
    icon: <><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>
  },
  {
    label: 'Start Soonest',
    value: '—',
    color: 'amber',
    icon: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>
  },
  {
    label: 'Campaigns Ending',
    value: '—',
    color: 'brand',
    icon: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>
  }
]

const typeColors = {
  Seasonal: 'bg-action-light text-green-700',
  'Flash Sale': 'bg-warning-light text-amber-700',
  Event: 'bg-purple-100 text-purple-700',
  Loyalty: 'bg-info-light text-blue-700',
  image_banner: 'bg-action-light text-green-700',
  pop_up_ad: 'bg-purple-100 text-purple-700',
}

const columns = [
  {
    header: 'Campaign',
    key: 'campaign_name',
    render: (row) => {
      const attrs = row.attributes || row
      return (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-neutral-200 flex-shrink-0 flex items-center justify-center">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11l19-9-9 19-2-8-8-2z" />
            </svg>
          </div>
          <div>
            <div className="font-semibold text-neutral-800 text-[13px]">{attrs.campaign_name}</div>
            <div className="text-[11px] text-neutral-400 font-mono">{attrs.uuid || row.id}</div>
          </div>
        </div>
      )
    }
  },
  {
    header: 'Type',
    key: 'campaign_type',
    render: (row) => {
      const attrs = row.attributes || row
      const label = attrs.campaign_type_label || attrs.campaign_type
      return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${typeColors[attrs.campaign_type] || 'bg-neutral-100 text-neutral-600'}`}>
          {label}
        </span>
      )
    }
  },
  {
    header: 'Start Date',
    key: 'start_date',
    render: (row) => {
      const attrs = row.attributes || row
      return <span className="text-[12.5px] text-neutral-700">{attrs.start_date || '—'}</span>
    }
  },
  {
    header: 'End Date',
    key: 'end_date',
    render: (row) => {
      const attrs = row.attributes || row
      return <span className="text-[12.5px] text-neutral-700">{attrs.end_date || '—'}</span>
    }
  },
  {
    header: 'Status',
    key: 'status',
    render: (row) => {
      const attrs = row.attributes || row
      return <StatusBadge status={attrs.status} />
    }
  },
  {
    header: 'Actions',
    key: 'actions',
    width: '60px',
    render: (row) => {
      const attrs = row.attributes || row
      const rowId = row.id
      return (
        <ActionMenu
          items={[
            {
              label: 'View',
              icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
              onClick: () => window.location.href = `/campaigns/${rowId}`
            },
            ...(['draft', 'active', 'scheduled'].includes(attrs.status) ? [{
              label: 'Edit',
              icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>,
              onClick: () => window.location.href = `/campaigns/${rowId}/edit`
            }] : []),
          ]}
        />
      )
    }
  }
]

export default function CampaignsPage () {
  const router = useRouter()
  const { permissions } = useAuthStore()
  const canCreate = permissions.includes('campaigns.create')
  const canUpdate = permissions.includes('campaigns.update')
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [typeFilter, setTypeFilter] = useQueryState('type', parseAsString.withDefault(''))

  const { data: apiData, meta, isLoading } = useList(ENDPOINTS.campaigns.list, {
    params: {
      page,
      'filter[q]': search || undefined,
      'filter[status]': activeTab !== 'all' ? activeTab : undefined,
      'filter[campaign_type]': typeFilter || undefined
    }
  })

  const kpis = meta?.statistics
    ? [
        { ...defaultKpis[0], value: String(meta.statistics.total || meta.total || 0) },
        { ...defaultKpis[1], value: String(meta.statistics.active || 0) },
        { ...defaultKpis[2], value: String(meta.statistics.scheduled || 0) },
        { ...defaultKpis[3], value: String(meta.statistics.ending_soon || 0) }
      ]
    : defaultKpis

  const statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Scheduled', value: 'scheduled' },
    { label: 'Completed', value: 'completed' },
    { label: 'Draft', value: 'draft' },
  ]

  const typeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Image Banner', value: 'image_banner' },
    { label: 'Pop-up Ad', value: 'pop_up_ad' },
  ]

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setPage(null)
  }

  return (
    <AppLayout breadcrumbs={['Content', 'Campaigns']}>
      <PageHeader
        title="Campaign Management"
        subtitle="Organize and track marketing campaigns"
      >
        {canCreate && (
          <Button variant="action" onClick={() => router.push('/campaigns/create')} icon={<><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>}>
            New Campaign
          </Button>
        )}
      </PageHeader>

      <KPIStrip items={kpis} />

      <FilterBar
        searchPlaceholder="Search campaigns..."
        value={search}
        onSearch={(v) => { setSearch(v || null); setPage(null) }}
      >
        <StatusTabs tabs={statusTabs} active={activeTab} onChange={handleTabChange} />
        <div className="w-px h-6 bg-neutral-200" />
        <FilterSelect options={typeOptions} value={typeFilter} onChange={(v) => { setTypeFilter(v || null); setPage(null) }} />
      </FilterBar>

      <DataTable
        columns={columns}
        rows={apiData}
        loading={isLoading}
        onRowClick={(row) => {
          router.push(`/campaigns/${row.id}`)
        }}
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
