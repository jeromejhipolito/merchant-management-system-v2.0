'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import useAuthStore from '@/stores/authStore'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import FilterBar, { StatusTabs } from '@/components/ui/FilterBar'
import DataTable from '@/components/ui/DataTable'
import StatusBadge from '@/components/ui/StatusBadge'
import Pagination from '@/components/ui/Pagination'
import ActionMenu from '@/components/ui/ActionMenu'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import Toast from '@/components/ui/Toast'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useList from '@/hooks/useList'
import useMutation from '@/hooks/useMutation'
import useToast from '@/hooks/useToast'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const EDITABLE_STATUSES = ['draft', 'for_review', 'rejected']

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
    label: 'Scheduled',
    value: '—',
    color: 'brand',
    icon: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>
  }
]

function formatDate (dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function AdsPage () {
  const router = useRouter()
  const { permissions } = useAuthStore()
  const canCreate = permissions.includes('ads.create')
  const canEdit = permissions.includes('ads.update')
  const canDelete = permissions.includes('ads.delete')
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [perPage, setPerPage] = useQueryState('per_page', parseAsInteger.withDefault(15))
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('-created_at'))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [showDeleted, setShowDeleted] = useQueryState('deleted', parseAsString.withDefault(''))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [selected, setSelected] = useState([])
  const [bulkAction, setBulkAction] = useState(null)

  const { toast, showToast, dismissToast } = useToast()
  const { mutate: deleteAd, isLoading: isDeleting } = useMutation('delete')
  const { mutate: restoreAd, isLoading: isRestoring } = useMutation('patch')

  const isShowingDeleted = showDeleted === 'true'

  const { data, meta, isLoading, isValidating, isFirstLoad, refresh } = useList(ENDPOINTS.ads.list, {
    params: {
      page,
      per_page: perPage,
      sort: sort || undefined,
      include: 'adsCategory,adsCategoryLocation,media',
      'filter[q]': search || undefined,
      'filter[status]': (!isShowingDeleted && activeTab !== 'all') ? activeTab : undefined,
      'filter[trashed]': isShowingDeleted ? 'only' : undefined
    }
  })

  const kpis = meta?.statistics
    ? [
        { ...defaultKpis[0], value: String(meta.statistics.total ?? meta.total ?? 0) },
        { ...defaultKpis[1], value: String(meta.statistics.active ?? 0) },
        { ...defaultKpis[2], value: String(meta.statistics.pending ?? 0) },
        { ...defaultKpis[3], value: String(meta.statistics.scheduled ?? 0) }
      ]
    : defaultKpis

  const statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Active', value: 'running' },
    { label: 'Scheduled', value: 'scheduled' },
    { label: 'Pending', value: 'for_review' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'Expired', value: 'expired' },
  ]

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setPage(null)
    setSelected([])
  }

  const handleToggleDeleted = () => {
    setShowDeleted(isShowingDeleted ? null : 'true')
    setActiveTab(null)
    setPage(null)
    setSelected([])
  }

  const handleDelete = async (ad) => {
    try {
      await deleteAd(ENDPOINTS.ads.destroy(ad.id))
      showToast({ title: 'Ad deleted successfully', variant: 'success' })
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      showToast({ title: 'Failed to delete ad', description: err?.message || 'Please try again.', variant: 'error' })
    }
  }

  const handleRestore = async (ad) => {
    try {
      await restoreAd(ENDPOINTS.ads.restore(ad.id))
      showToast({ title: 'Ad restored successfully', variant: 'success' })
      refresh()
    } catch (err) {
      showToast({ title: 'Failed to restore ad', description: err?.message || 'Please try again.', variant: 'error' })
    }
  }

  const handleBulkDelete = async () => {
    let successCount = 0
    for (const id of selected) {
      try {
        await deleteAd(ENDPOINTS.ads.destroy(id))
        successCount++
      } catch { /* continue */ }
    }
    showToast({ title: `${successCount} ad${successCount !== 1 ? 's' : ''} deleted`, variant: 'success' })
    setSelected([])
    setBulkAction(null)
    refresh()
  }

  const handleBulkRestore = async () => {
    let successCount = 0
    for (const id of selected) {
      try {
        await restoreAd(ENDPOINTS.ads.restore(id))
        successCount++
      } catch { /* continue */ }
    }
    showToast({ title: `${successCount} ad${successCount !== 1 ? 's' : ''} restored`, variant: 'success' })
    setSelected([])
    setBulkAction(null)
    refresh()
  }

  const handleExport = useCallback(async () => {
    try {
      const response = await api.get(ENDPOINTS.ads.list, {
        params: {
          include: 'adsCategory,adsCategoryLocation',
          'filter[q]': search || undefined,
          'filter[status]': (!isShowingDeleted && activeTab !== 'all') ? activeTab : undefined,
          'filter[trashed]': isShowingDeleted ? 'only' : undefined,
          per_page: 1000
        }
      })
      const rows = response?.data?.data || response?.data || []
      if (!rows.length) {
        showToast({ title: 'No data', description: 'No ads to export', variant: 'error' })
        return
      }
      const headers = ['ID', 'Code', 'Campaign Name', 'Category', 'Placement', 'Status', 'Start Date', 'End Date']
      const csvRows = rows.map((r) => {
        const attr = r.attributes || r
        return [
          attr.id || r.id,
          attr.code,
          attr.ads_campaign_name,
          attr.adsCategory?.name || r.adsCategory?.name || '',
          attr.adsCategoryLocation?.name || r.adsCategoryLocation?.name || '',
          attr.status,
          attr.start_date,
          attr.end_date
        ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
      })
      const csv = [headers.join(','), ...csvRows].join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `ads-export-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
      showToast({ title: 'Export complete', description: `${rows.length} ads exported` })
    } catch {
      showToast({ title: 'Export failed', description: 'Could not export ads', variant: 'error' })
    }
  }, [activeTab, search, isShowingDeleted, showToast])

  const toggleSelect = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  const toggleSelectAll = () => {
    if (!data?.length) return
    const allIds = data.map((r) => r.id)
    const allSelected = allIds.every((id) => selected.includes(id))
    setSelected(allSelected ? selected.filter((id) => !allIds.includes(id)) : [...new Set([...selected, ...allIds])])
  }

  const allOnPageSelected = data?.length > 0 && data.every((r) => selected.includes(r.id))

  const columns = [
    {
      header: (
        <input
          type="checkbox"
          checked={allOnPageSelected}
          onChange={toggleSelectAll}
          className="w-3.5 h-3.5 rounded border-neutral-300 cursor-pointer accent-brand-600"
        />
      ),
      key: 'select',
      width: '40px',
      render: (row) => (
        <input
          type="checkbox"
          checked={selected.includes(row.id)}
          onChange={(e) => { e.stopPropagation(); toggleSelect(row.id) }}
          onClick={(e) => e.stopPropagation()}
          className="w-3.5 h-3.5 rounded border-neutral-300 cursor-pointer accent-brand-600"
        />
      )
    },
    {
      header: 'Ad Creative',
      key: 'ads_campaign_name',
      sortKey: 'ads_campaign_name',
      render: (row) => {
        const bannerUrl = row.meta?.media?.ads_banners
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-12 h-[34px] rounded bg-neutral-100 flex-shrink-0 flex items-center justify-center overflow-hidden">
              {bannerUrl ? (
                <img src={bannerUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a3a3a3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              )}
            </div>
            <div>
              <div className="font-semibold text-neutral-800 text-[13px]">{row.ads_campaign_name}</div>
              <div className="text-[11px] text-neutral-400 font-mono">{row.code || row.id}</div>
            </div>
          </div>
        )
      }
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
      sortKey: 'start_date',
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
      sortKey: 'status',
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: '',
      key: 'actions',
      width: '50px',
      render: (row) => {
        const isDeleted = row.status === 'inactive' || row.deleted_at
        const isEditable = EDITABLE_STATUSES.includes(row.status)
        return (
          <ActionMenu
            items={isDeleted
              ? [
                  {
                    label: 'View',
                    icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                    onClick: () => router.push(`/ads/${row.id}`)
                  },
                  ...(canDelete ? [{
                    label: 'Restore',
                    icon: <><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></>,
                    onClick: () => handleRestore(row)
                  }] : [])
                ]
              : [
                  {
                    label: 'View',
                    icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                    onClick: () => router.push(`/ads/${row.id}`)
                  },
                  ...(canEdit && isEditable ? [{
                    label: 'Edit',
                    icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>,
                    onClick: () => router.push(`/ads/${row.id}/edit`)
                  }] : []),
                  ...(canDelete ? [{
                    label: 'Delete',
                    icon: <><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
                    danger: true,
                    onClick: () => setDeleteTarget(row)
                  }] : [])
                ]
            }
          />
        )
      }
    }
  ]

  if (isFirstLoad) return (
    <AppLayout breadcrumbs={['Operations', 'Ads']}>
      <PageSkeleton />
    </AppLayout>
  )

  return (
    <AppLayout breadcrumbs={['Operations', 'Ads']}>
      {toast && <Toast {...toast} onDismiss={dismissToast} />}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-[400px] w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
              </div>
              <div>
                <h3 className="font-display text-[16px] font-semibold text-neutral-900">Delete Ad</h3>
                <p className="text-[13px] text-neutral-500 mt-0.5">This ad will be moved to inactive.</p>
              </div>
            </div>
            <p className="text-[13px] text-neutral-600 mb-5">
              Are you sure you want to delete <strong>{deleteTarget.ads_campaign_name}</strong>? The ad will be moved to inactive and can be restored later.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteTarget)} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {bulkAction && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-[400px] w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${bulkAction === 'delete' ? 'bg-red-100' : 'bg-green-100'}`}>
                {bulkAction === 'delete' ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2"><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
                )}
              </div>
              <div>
                <h3 className="font-display text-[16px] font-semibold text-neutral-900">
                  {bulkAction === 'delete' ? 'Bulk Delete' : 'Bulk Restore'}
                </h3>
                <p className="text-[13px] text-neutral-500 mt-0.5">
                  {selected.length} ad{selected.length !== 1 ? 's' : ''} selected
                </p>
              </div>
            </div>
            <p className="text-[13px] text-neutral-600 mb-5">
              {bulkAction === 'delete'
                ? `Are you sure you want to delete ${selected.length} ad${selected.length !== 1 ? 's' : ''}? They will be moved to inactive and can be restored later.`
                : `Are you sure you want to restore ${selected.length} ad${selected.length !== 1 ? 's' : ''}? They will be set to "Pending Review" status.`
              }
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <Button variant="outline" onClick={() => setBulkAction(null)}>Cancel</Button>
              <Button
                variant={bulkAction === 'delete' ? 'danger' : 'action'}
                onClick={bulkAction === 'delete' ? handleBulkDelete : handleBulkRestore}
                disabled={isDeleting || isRestoring}
              >
                {isDeleting || isRestoring ? 'Processing...' : bulkAction === 'delete' ? 'Delete All' : 'Restore All'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <PageHeader
        title="Ads Management"
        subtitle="Review and manage merchant advertisements"
      >
        <Button variant="ghost" icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>} onClick={handleExport}>
          Export
        </Button>
        {canCreate && (
          <Button variant="action" icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>} onClick={() => router.push('/ads/create')}>
            Create Ad
          </Button>
        )}
      </PageHeader>

      <KPIStrip items={kpis} />

      {selected.length > 0 && (
        <div className="bg-brand-50 border border-brand-200 rounded-lg px-4 py-2.5 mb-4 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-brand-700">
            {selected.length} ad{selected.length !== 1 ? 's' : ''} selected
          </span>
          <div className="flex items-center gap-2">
            {isShowingDeleted && canDelete && (
              <Button variant="action" size="sm" onClick={() => setBulkAction('restore')}>
                Restore Selected
              </Button>
            )}
            {!isShowingDeleted && canDelete && (
              <Button variant="danger" size="sm" onClick={() => setBulkAction('delete')}>
                Delete Selected
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
              Clear
            </Button>
          </div>
        </div>
      )}

      <FilterBar
        searchPlaceholder="Search ads..."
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
      </FilterBar>

      <DataTable
        columns={columns}
        rows={data}
        loading={isLoading}
        validating={isValidating}
        sort={sort}
        onSort={(s) => { setSort(s || null); setPage(null) }}
        onRowClick={(row) => router.push(`/ads/${row.id}`)}
        emptyState={
          <EmptyState
            title={isShowingDeleted ? 'No deleted ads' : 'No ads found'}
            description={isShowingDeleted ? 'There are no deleted ads to show.' : (search || activeTab !== 'all' ? 'Try adjusting your search or filters.' : 'Get started by creating your first ad.')}
            action={
              isShowingDeleted
                ? <Button variant="ghost" onClick={handleToggleDeleted}>Show Active Ads</Button>
                : search || activeTab !== 'all'
                  ? <Button variant="ghost" onClick={() => { setSearch(null); setActiveTab(null); setPage(null) }}>Clear Filters</Button>
                  : canCreate ? <Button variant="action" icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>} onClick={() => router.push('/ads/create')}>Create Ad</Button> : null
            }
          />
        }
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
    </AppLayout>
  )
}
