'use client'

import { useState, useCallback } from 'react'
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
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useList from '@/hooks/useList'
import useMutation from '@/hooks/useMutation'
import useToast from '@/hooks/useToast'
import api from '@/lib/api'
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
    label: 'Scheduled',
    value: '—',
    color: 'amber',
    icon: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>
  },
  {
    label: 'Ready to Publish',
    value: '—',
    color: 'brand',
    icon: <><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></>
  }
]

const typeColors = {
  image_banner: 'bg-action-light text-green-700',
  pop_up_ad: 'bg-purple-100 text-purple-700',
}

export default function CampaignsPage () {
  const router = useRouter()
  const { permissions } = useAuthStore()
  const canCreate = permissions.includes('campaign.create')
  const canDelete = permissions.includes('campaign.delete')
  const { toast, showToast, dismissToast } = useToast()
  const { mutate: restoreMutate } = useMutation('patch')
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [perPage, setPerPage] = useQueryState('per_page', parseAsInteger.withDefault(15))
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('-created_at'))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [typeFilter, setTypeFilter] = useQueryState('type', parseAsString.withDefault(''))
  const [showDeleted, setShowDeleted] = useQueryState('deleted', parseAsString.withDefault(''))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const isShowingDeleted = showDeleted === 'true'

  const { data: apiData, meta, isLoading, isValidating, isFirstLoad, mutate: refreshList } = useList(ENDPOINTS.campaigns.list, {
    params: {
      page,
      per_page: perPage,
      sort: sort || undefined,
      'filter[q]': search || undefined,
      'filter[status]': (!isShowingDeleted && activeTab !== 'all') ? activeTab : undefined,
      'filter[campaign_type]': (!isShowingDeleted && typeFilter) ? typeFilter : undefined,
      'filter[trashed]': isShowingDeleted ? 'only' : undefined
    }
  })

  const stats = meta?.statistics || {}
  const kpis = [
    { ...defaultKpis[0], value: String(stats.total || meta?.total || 0) },
    { ...defaultKpis[1], value: String(stats.active || 0) },
    { ...defaultKpis[2], value: String(stats.scheduled || 0) },
    { ...defaultKpis[3], value: String(stats.ready_for_publish || 0) }
  ]

  const statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Ready', value: 'ready_for_publish' },
    { label: 'Scheduled', value: 'scheduled' },
    { label: 'Active', value: 'active' },
    { label: 'Completed', value: 'completed' },
    { label: 'Paused', value: 'paused' },
    { label: 'Cancelled', value: 'cancelled' },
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

  const handleToggleDeleted = () => {
    setShowDeleted(isShowingDeleted ? null : 'true')
    setActiveTab(null)
    setTypeFilter(null)
    setPage(null)
  }

  const handleRestore = useCallback(async (campaign) => {
    try {
      await restoreMutate(ENDPOINTS.campaigns.restore(campaign.id))
      showToast({ title: 'Campaign restored', description: `${campaign.name} has been restored` })
      refreshList()
    } catch (err) {
      showToast({ title: 'Error', description: err?.message || 'Failed to restore campaign', variant: 'error' })
    }
  }, [restoreMutate, showToast, refreshList])

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await api.delete(ENDPOINTS.campaigns.destroy(deleteTarget.id))
      showToast({ title: 'Campaign deleted', description: `${deleteTarget.name} has been removed` })
      setDeleteTarget(null)
      refreshList()
    } catch (err) {
      showToast({ title: 'Error', description: err?.message || 'Failed to delete campaign', variant: 'error' })
    } finally {
      setIsDeleting(false)
    }
  }, [deleteTarget, showToast, refreshList])

  const columns = [
    {
      header: 'Campaign',
      key: 'campaign_name',
      sortKey: 'campaign_name',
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
      sortKey: 'campaign_type',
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
      sortKey: 'start_date',
      render: (row) => {
        const attrs = row.attributes || row
        return <span className="text-[12.5px] text-neutral-700">{attrs.start_date || '—'}</span>
      }
    },
    {
      header: 'End Date',
      key: 'end_date',
      sortKey: 'end_date',
      render: (row) => {
        const attrs = row.attributes || row
        return <span className="text-[12.5px] text-neutral-700">{attrs.end_date || '—'}</span>
      }
    },
    {
      header: 'Status',
      key: 'status',
      sortKey: 'status',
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
        const isDeleted = !!attrs.deleted_at
        const isEditable = attrs.status === 'ready_for_publish'
        const isDeletable = ['ready_for_publish', 'paused', 'cancelled'].includes(attrs.status)
        return (
          <ActionMenu
            items={isDeleted
              ? [
                  {
                    label: 'View',
                    icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                    onClick: () => router.push(`/campaigns/${rowId}`)
                  },
                  ...(canDelete ? [{
                    label: 'Restore',
                    icon: <><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></>,
                    onClick: () => handleRestore({ id: rowId, name: attrs.campaign_name })
                  }] : [])
                ]
              : [
                  {
                    label: 'View',
                    icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                    onClick: () => router.push(`/campaigns/${rowId}`)
                  },
                  ...(isEditable ? [{
                    label: 'Edit',
                    icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>,
                    onClick: () => router.push(`/campaigns/${rowId}/edit`)
                  }] : []),
                  ...(isDeletable && canDelete ? [{
                    label: 'Delete',
                    icon: <><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
                    variant: 'danger',
                    onClick: () => setDeleteTarget({ id: rowId, name: attrs.campaign_name, uuid: attrs.uuid })
                  }] : []),
                ]
            }
          />
        )
      }
    }
  ]

  if (isFirstLoad) return (
    <AppLayout breadcrumbs={['Operations', 'Campaigns']}>
      <PageSkeleton />
    </AppLayout>
  )

  return (
    <AppLayout breadcrumbs={['Operations', 'Campaigns']}>
      <PageHeader
        title="Campaign Management"
        subtitle="Organize and track marketing campaigns"
      >
        {canCreate && (
          <Button variant="action" onClick={() => router.push('/campaigns/create')} icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>}>
            New Campaign
          </Button>
        )}
      </PageHeader>

      <KPIStrip items={kpis} />

      <FilterBar
        searchPlaceholder="Search campaigns..."
        value={search}
        onSearch={(v) => { setSearch(v || null); setPage(null) }}
        actions={
          <button
            onClick={handleToggleDeleted}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
              isShowingDeleted
                ? 'bg-red-50 text-red-600 border border-red-200'
                : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200 border border-transparent'
            }`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
            Show Deleted
          </button>
        }
      >
        {!isShowingDeleted && <StatusTabs tabs={statusTabs} active={activeTab} onChange={handleTabChange} />}
        {!isShowingDeleted && <div className="w-px h-6 bg-neutral-200" />}
        {!isShowingDeleted && <FilterSelect options={typeOptions} value={typeFilter} onChange={(v) => { setTypeFilter(v || null); setPage(null) }} />}
      </FilterBar>

      <DataTable
        columns={columns}
        rows={apiData}
        loading={isLoading}
        validating={isValidating}
        sort={sort}
        onSort={(s) => { setSort(s || null); setPage(null) }}
        onRowClick={(row) => router.push(`/campaigns/${row.id}`)}
      />

      <div className='flex items-center justify-between'>
        <Pagination
          page={meta?.current_page || page}
          totalPages={meta?.last_page || 1}
          total={meta?.total || 0}
          perPage={meta?.per_page || perPage}
          onPageChange={setPage}
        />
        <div className='flex items-center gap-2 pr-5'>
          <span className='text-[11px] text-neutral-400'>Per page</span>
          <select
            value={perPage}
            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(null) }}
            className='h-8 px-2 text-[12px] bg-surface-base border border-neutral-200 rounded-md text-neutral-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/20'
          >
            <option value={10}>10</option>
            <option value={15}>15</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
            <option value={50}>50</option>
          </select>
        </div>
      </div>

      <Modal
        open={!!deleteTarget}
        variant='delete'
        title='Delete Campaign?'
        message={<span>Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.</span>}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
