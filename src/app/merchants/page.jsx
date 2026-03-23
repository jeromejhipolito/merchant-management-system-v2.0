'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import FilterBar, { StatusTabs } from '@/components/ui/FilterBar'
import DataTable from '@/components/ui/DataTable'
import StatusBadge from '@/components/ui/StatusBadge'
import ActionMenu from '@/components/ui/ActionMenu'
import Modal from '@/components/ui/Modal'
import Toast from '@/components/ui/Toast'
import useToast from '@/hooks/useToast'

import Pagination from '@/components/ui/Pagination'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import useList from '@/hooks/useList'
import useAuthStore from '@/stores/authStore'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

function KPISkeletonStrip () {
  return (
    <div className='grid grid-cols-4 gap-4 mb-5 max-lg:grid-cols-2 max-sm:grid-cols-1'>
      {[...Array(4)].map((_, i) => (
        <div key={i} className='bg-surface-base rounded-lg border border-neutral-200 p-4 flex items-center gap-3.5'>
          <Skeleton width={40} height={40} rounded='rounded-lg' />
          <div className='min-w-0 flex-1'>
            <Skeleton height={10} width={80} className='mb-2' />
            <Skeleton height={20} width={48} />
          </div>
        </div>
      ))}
    </div>
  )
}

function TableSkeleton () {
  return (
    <div className='bg-surface-base rounded-lg border border-neutral-200 overflow-hidden'>
      <div className='overflow-x-auto'>
        <table className='w-full border-collapse'>
          <thead>
            <tr className='border-b border-neutral-200'>
              <th className='text-left px-4 py-3 bg-neutral-50/60'>
                <Skeleton height={10} width={70} />
              </th>
              <th className='text-left px-4 py-3 bg-neutral-50/60'>
                <Skeleton height={10} width={60} />
              </th>
              <th className='text-left px-4 py-3 bg-neutral-50/60'>
                <Skeleton height={10} width={50} />
              </th>
              <th className='text-left px-4 py-3 bg-neutral-50/60'>
                <Skeleton height={10} width={40} />
              </th>
              <th className='text-left px-4 py-3 bg-neutral-50/60'>
                <Skeleton height={10} width={30} />
              </th>
            </tr>
          </thead>
          <tbody>
            {[...Array(8)].map((_, ri) => (
              <tr key={ri} className='border-b border-neutral-100 last:border-b-0'>
                <td className='px-4 py-3'>
                  <div className='flex items-center gap-2.5'>
                    <Skeleton width={32} height={32} rounded='rounded-full' />
                    <div>
                      <Skeleton height={14} width={140} className='mb-1.5' />
                      <Skeleton height={10} width={90} />
                    </div>
                  </div>
                </td>
                <td className='px-4 py-3'><Skeleton height={14} width={100} /></td>
                <td className='px-4 py-3'><Skeleton height={22} width={72} rounded='rounded-full' /></td>
                <td className='px-4 py-3'><Skeleton height={22} width={40} rounded='rounded-full' /></td>
                <td className='px-4 py-3'><Skeleton height={14} width={20} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const defaultKpis = [
  {
    label: 'Total Merchants',
    value: '—',
    color: 'blue',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
  },
  {
    label: 'Approved',
    value: '—',
    color: 'green',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
  },
  {
    label: 'Pending',
    value: '—',
    color: 'amber',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
  },
  {
    label: 'Rejected',
    value: '—',
    color: 'red',
    icon: <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>
  }
]

function buildTrend (today, yesterday) {
  const diff = today - yesterday
  if (diff === 0) return null
  return {
    direction: diff > 0 ? 'up' : 'down',
    label: `${diff > 0 ? '+' : ''}${diff} vs yesterday`
  }
}

function StatusToggle ({ checked, loading, onClick, disabled, disabledReason }) {
  return (
    <div className='relative group'>
      <button
        type='button'
        role='switch'
        aria-checked={!!checked}
        onClick={(e) => { e.stopPropagation(); if (!disabled) onClick() }}
        disabled={loading || disabled}
        className={`relative inline-flex h-[22px] w-[40px] items-center rounded-full transition-colors border-none ${
          disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
        } ${checked ? 'bg-brand-600' : 'bg-neutral-300'
        } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span className={`inline-block h-[16px] w-[16px] rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-[20px]' : 'translate-x-[3px]'
        }`} />
      </button>
      {disabled && disabledReason && (
        <div className='absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-neutral-800 text-white text-[11px] rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50'>
          {disabledReason}
          <div className='absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-neutral-800' />
        </div>
      )}
    </div>
  )
}

export default function MerchantsPage () {
  const router = useRouter()
  const { toast, showToast, dismissToast } = useToast()
  const { permissions } = useAuthStore()
  const canCreate = permissions.includes('merchant.create')
  const canEdit = permissions.includes('merchant.update')
  const canDelete = permissions.includes('merchant.delete')
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [showDeleted, setShowDeleted] = useQueryState('deleted', parseAsString.withDefault(''))
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('-created_at'))
  const [perPage, setPerPage] = useQueryState('per_page', parseAsInteger.withDefault(30))
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [statusTarget, setStatusTarget] = useState(null)
  const [statusLoading, setStatusLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const isShowingDeleted = showDeleted === 'true'

  function handleToggleClick (row) {
    setStatusTarget(row)
    setShowStatusModal(true)
  }

  const handleToggleDeleted = () => {
    setShowDeleted(isShowingDeleted ? null : 'true')
    setActiveTab(null)
    setPage(null)
  }

  async function handleConfirmToggle () {
    if (!statusTarget) return
    setStatusLoading(true)
    try {
      await api.post(ENDPOINTS.merchants.toggleActive(statusTarget.slug))
      showToast({ title: 'Status updated', description: `${statusTarget.name} is now ${statusTarget.is_active ? 'inactive' : 'active'}` })
      mutate()
    } catch (err) {
      const errorMsg = err.errors
        ? Object.values(err.errors).flat()[0]
        : err.message
      showToast({ title: 'Status update failed', description: errorMsg || 'Something went wrong', variant: 'error' })
    } finally {
      setStatusLoading(false)
      setShowStatusModal(false)
      setStatusTarget(null)
    }
  }

  async function handleDelete () {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await api.delete(ENDPOINTS.merchants.delete(deleteTarget.slug))
      showToast({ title: 'Merchant deleted', description: `${deleteTarget.name} has been deleted` })
      mutate()
    } catch (err) {
      const errorMsg = err.errors
        ? Object.values(err.errors).flat()[0]
        : err.message
      showToast({ title: 'Delete failed', description: errorMsg || 'Something went wrong', variant: 'error' })
    } finally {
      setDeleteLoading(false)
      setDeleteTarget(null)
    }
  }

  async function handleRestore (row) {
    try {
      await api.patch(ENDPOINTS.merchants.restore(row.id))
      showToast({ title: 'Merchant restored', description: `${row.name} has been restored` })
      mutate()
    } catch (err) {
      const errorMsg = err.errors
        ? Object.values(err.errors).flat()[0]
        : err.message
      showToast({ title: 'Restore failed', description: errorMsg || 'Something went wrong', variant: 'error' })
    }
  }

  const columns = [
    {
      header: 'Merchant',
      key: 'name',
      sortKey: 'name',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.name} size={32} src={row.meta?.media?.logo} />
          <div>
            <div className="font-semibold text-neutral-800">{row.name}</div>
            <div className="text-[11px] text-neutral-400 font-mono">{row.code}</div>
          </div>
        </div>
      )
    },
    { header: 'Category', key: 'line_of_business_name' },
    {
      header: 'Status',
      key: 'status',
      sortKey: 'status',
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'Active',
      key: 'is_active',
      width: '80px',
      render: (row) => {
        if (isShowingDeleted) return <span className="text-[11px] text-neutral-400">—</span>
        const missingOrg = !row.business_organization_id
        const missingLogo = !row.meta?.media?.logo
        const missingFeatureImage = !row.meta?.media?.feature_image
        const canToggle = !missingOrg && !missingLogo && !missingFeatureImage
        const reason = missingOrg
          ? 'Business organization required'
          : missingLogo
            ? 'Logo required to toggle status'
            : missingFeatureImage
              ? 'Feature image required to toggle status'
              : null

        return (
          <StatusToggle
            checked={!!row.is_active}
            loading={statusLoading && statusTarget?.slug === row.slug}
            onClick={() => handleToggleClick(row)}
            disabled={!canToggle}
            disabledReason={reason}
          />
        )
      }
    },
    {
      header: '',
      key: 'actions',
      width: '50px',
      render: (row) => {
        const isDeleted = !!row.deleted_at

        return (
          <ActionMenu
            items={isDeleted
              ? [
                  {
                    label: 'View',
                    icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                    onClick: () => router.push(`/merchants/${row.slug}`)
                  },
                  ...(canDelete
                    ? [{
                        label: 'Restore',
                        icon: <><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></>,
                        onClick: () => handleRestore(row)
                      }]
                    : [])
                ]
              : [
                  {
                    label: 'View',
                    icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>,
                    onClick: () => router.push(`/merchants/${row.slug}`)
                  },
                  ...(canEdit
                    ? [{
                        label: 'Edit',
                        icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>,
                        onClick: () => router.push(`/merchants/${row.slug}/edit`)
                      }]
                    : []),
                  ...(canDelete
                    ? [{
                        label: 'Delete',
                        icon: <><path d="M3 6h18" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
                        danger: true,
                        onClick: () => setDeleteTarget(row)
                      }]
                    : [])
                ]
            }
          />
        )
      }
    }
  ]

  const { data, meta, isLoading, isValidating, mutate } = useList(ENDPOINTS.merchants.list, {
    params: {
      page,
      per_page: perPage,
      sort: sort || undefined,
      'filter[q]': search || undefined,
      'filter[status]': (!isShowingDeleted && activeTab !== 'all') ? activeTab : undefined,
      'filter[trashed]': isShowingDeleted ? 'only' : undefined
    }
  })

  const stats = meta?.statistics
  const kpis = stats
    ? [
        { ...defaultKpis[0], value: String(stats.total || 0), trend: buildTrend(stats.total_today || 0, stats.total_yesterday || 0) },
        { ...defaultKpis[1], value: String(stats.approved || 0), trend: buildTrend(stats.approved_today || 0, stats.approved_yesterday || 0) },
        { ...defaultKpis[2], value: String(stats.pending || 0), trend: buildTrend(stats.pending_today || 0, stats.pending_yesterday || 0) },
        { ...defaultKpis[3], value: String(stats.rejected || 0), trend: buildTrend(stats.rejected_today || 0, stats.rejected_yesterday || 0) }
      ]
    : defaultKpis

  const statusTabs = [
    { label: 'All', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'For Approval', value: 'for approval' },
    { label: 'Approved', value: 'approved' },
    { label: 'Rejected', value: 'rejected' },
  ]

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setPage(null)
  }

  return (
    <AppLayout breadcrumbs={['Operations', 'Merchants']}>
      <Toast toast={toast} onDismiss={dismissToast} />
      <Modal
        open={showStatusModal}
        variant='confirm'
        title={statusTarget?.is_active ? 'Deactivate Merchant?' : 'Activate Merchant?'}
        message={<span>Are you sure you want to {statusTarget?.is_active ? 'deactivate' : 'activate'} <strong>{statusTarget?.name}</strong>? {statusTarget?.is_active ? 'The merchant will lose access to their portal.' : 'The merchant will regain access to their portal.'}</span>}
        confirmLabel={statusTarget?.is_active ? 'Deactivate' : 'Activate'}
        confirmColor={statusTarget?.is_active ? 'amber' : 'brand'}
        onClose={() => { setShowStatusModal(false); setStatusTarget(null) }}
        onConfirm={handleConfirmToggle}
        isLoading={statusLoading}
      />
      <Modal
        open={!!deleteTarget}
        variant='confirm'
        title='Delete Merchant?'
        message={<span>Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This merchant will be moved to deleted records and can be restored later.</span>}
        confirmLabel='Delete'
        confirmColor='red'
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={deleteLoading}
      />
      <PageHeader
        title="Merchant Management"
        subtitle="Manage and monitor all registered merchants"
      >
        {canCreate && (
          <Button variant="action" icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>} onClick={() => router.push('/merchants/enroll')}>
            Enroll Merchant
          </Button>
        )}
      </PageHeader>

      {isLoading ? <KPISkeletonStrip /> : <KPIStrip items={kpis} />}

      <FilterBar
        searchPlaceholder="Search by name or ID..."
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

      {isLoading
        ? <TableSkeleton />
        : (
          <DataTable
            columns={columns}
            rows={data}
            loading={isLoading}
            validating={isValidating}
            sort={sort}
            onSort={(s) => { setSort(s || null); setPage(null) }}
            onRowClick={(row) => router.push(`/merchants/${row.slug}`)}
          />
          )}

      {!isLoading && (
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
              <option value={20}>20</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
