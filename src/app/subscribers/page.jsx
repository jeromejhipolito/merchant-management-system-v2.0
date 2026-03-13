'use client'

import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import useAuthStore from '@/stores/authStore'
import usePermissionGuard from '@/hooks/usePermissionGuard'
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
    label: 'Total Subscribers',
    value: '—',
    color: 'blue',
    icon: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>
  },
  {
    label: 'Active',
    value: '—',
    color: 'green',
    icon: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>
  },
  {
    label: 'Premium Subscribers',
    value: '—',
    color: 'amber',
    icon: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  },
  {
    label: 'Monthly Growth',
    value: '—',
    color: 'brand',
    icon: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></>
  }
]

const planChipStyles = {
  Free: 'bg-neutral-100 text-neutral-600',
  Premium: 'bg-gradient-to-r from-amber-50 to-amber-100 text-amber-800 border border-amber-200',
  Enterprise: 'bg-gradient-to-r from-purple-50 to-purple-100 text-purple-800 border border-purple-200',
}

const avatarGradients = [
  'bg-gradient-to-br from-action to-brand-600',
  'bg-gradient-to-br from-blue-500 to-blue-700',
  'bg-gradient-to-br from-pink-400 to-pink-700',
  'bg-gradient-to-br from-amber-400 to-amber-600',
  'bg-gradient-to-br from-purple-400 to-purple-700',
  'bg-gradient-to-br from-teal-400 to-teal-700',
  'bg-gradient-to-br from-orange-400 to-orange-600',
  'bg-gradient-to-br from-indigo-400 to-indigo-600',
]

const spentStyles = {
  high: 'text-neutral-900',
  mid: 'text-neutral-700',
  low: 'text-neutral-400',
}

const columns = [
  {
    header: 'Subscriber',
    key: 'name',
    render: (row) => (
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-[13px] font-bold text-white ${avatarGradients[row.gradientIdx % avatarGradients.length]}`}>
          {row.initials}
        </div>
        <div>
          <div className="font-semibold text-neutral-900 text-[13px]">{row.name}</div>
          <div className="text-[11.5px] text-neutral-400">{row.email}</div>
        </div>
      </div>
    )
  },
  {
    header: 'Plan',
    key: 'plan',
    render: (row) => (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${planChipStyles[row.plan]}`}>
        {row.plan === 'Premium' && (
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor" stroke="none">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        )}
        {row.plan === 'Enterprise' && (
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
        )}
        {row.plan}
      </span>
    )
  },
  {
    header: 'Status',
    key: 'status',
    render: (row) => <StatusBadge status={row.status} />
  },
  {
    header: 'Joined',
    key: 'joined',
    render: (row) => <span className="text-[12.5px] text-neutral-600">{row.joined}</span>
  },
  {
    header: 'Last Active',
    key: 'lastActive',
    render: (row) => (
      <span className={`text-[12.5px] ${row.isRecent ? 'text-success font-medium' : 'text-neutral-400'}`}>
        {row.lastActive}
      </span>
    )
  },
  {
    header: 'Tickets Purchased',
    key: 'tickets',
    render: (row) => <span className="font-mono text-[13px] font-semibold text-neutral-800">{row.tickets}</span>
  },
  {
    header: 'Total Spent',
    key: 'spent',
    render: (row) => (
      <span className={`font-mono text-[13px] font-semibold ${spentStyles[row.spentLevel]}`}>{row.spent}</span>
    )
  },
  {
    header: 'Actions',
    key: 'actions',
    width: '60px',
    render: null
  }
]

export default function SubscribersPage() {
  const router = useRouter()
  const hasAccess = usePermissionGuard('customers.viewAny')
  const { permissions } = useAuthStore()
  const canManage = permissions.includes('customers.update') || permissions.includes('customers.create')
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [plan, setPlan] = useQueryState('plan', parseAsString.withDefault(''))
  const [dateJoined, setDateJoined] = useQueryState('date', parseAsString.withDefault(''))

  const { data: apiData, meta, isLoading } = useList(ENDPOINTS.customers.list, {
    params: {
      page,
      'filter[q]': search || undefined,
      'filter[status]': activeTab !== 'all' ? activeTab : undefined,
      'filter[plan]': plan || undefined,
      'filter[date_joined]': dateJoined || undefined
    }
  })

  const actionsColumn = {
    header: 'Actions',
    key: 'actions',
    width: '60px',
    render: (row) => (
      <ActionMenu
        items={[
          { label: 'View Profile', icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>, onClick: () => router.push(`/subscribers/${row.id || row.uuid}`) },
          { label: 'Send Notification', icon: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>, onClick: () => router.push(`/subscribers/${row.id || row.uuid}`) },
          { label: 'Deactivate', icon: <><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></>, onClick: () => router.push(`/subscribers/${row.id || row.uuid}`), danger: true },
        ]}
      />
    )
  }

  const tableColumns = columns.map(col => col.key === 'actions' ? actionsColumn : col)

  if (!hasAccess) return null

  const kpis = meta?.statistics
    ? [
        { ...defaultKpis[0], value: String(meta.statistics.total || meta.total || 0) },
        { ...defaultKpis[1], value: String(meta.statistics.active || 0) },
        { ...defaultKpis[2], value: String(meta.statistics.premium || 0) },
        { ...defaultKpis[3], value: meta.statistics.monthly_growth || '—' }
      ]
    : defaultKpis

  const statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ]

  const planOptions = [
    { label: 'All Plans', value: '' },
    { label: 'Free', value: 'free' },
    { label: 'Premium', value: 'premium' },
    { label: 'Enterprise', value: 'enterprise' },
  ]

  const dateOptions = [
    { label: 'Date Joined: All Time', value: '' },
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' },
  ]

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setPage(null)
  }

  const handlePlanChange = (v) => {
    setPlan(v || null)
    setPage(null)
  }

  const handleDateChange = (v) => {
    setDateJoined(v || null)
    setPage(null)
  }

  return (
    <AppLayout breadcrumbs={['Content', 'B-Ticket Subscribers']}>
      <PageHeader
        title="B-Ticket Subscribers"
        subtitle="Manage platform subscribers and their activity"
      >
        {canManage && (
          <>
            <Button variant="ghost" icon={<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>}>
              Export CSV
            </Button>
            <Button variant="outline" icon={<><path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0" /></>}>
              Send Notification
            </Button>
          </>
        )}
      </PageHeader>

      <KPIStrip items={kpis} />

      <FilterBar
        searchPlaceholder="Search by name or email..."
        value={search}
        onSearch={(v) => { setSearch(v || null); setPage(null) }}
        actions={
          canManage
            ? <Button variant="ghost" icon={<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></>}>
                Export
              </Button>
            : null
        }
      >
        <StatusTabs tabs={statusTabs} active={activeTab} onChange={handleTabChange} />
        <div className="w-px h-6 bg-neutral-200" />
        <FilterSelect options={planOptions} value={plan} onChange={handlePlanChange} />
        <FilterSelect options={dateOptions} value={dateJoined} onChange={handleDateChange} />
      </FilterBar>

      <DataTable
        columns={tableColumns}
        rows={apiData}
        loading={isLoading}
        onRowClick={(row) => router.push(`/subscribers/${row.id || row.uuid}`)}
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
