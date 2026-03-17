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
                <td className='px-4 py-3'>
                  <Skeleton height={14} width={100} />
                </td>
                <td className='px-4 py-3'>
                  <Skeleton height={22} width={72} rounded='rounded-full' />
                </td>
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
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('all'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [statusTarget, setStatusTarget] = useState(null)
  const [statusLoading, setStatusLoading] = useState(false)

  function handleToggleClick (row) {
    setStatusTarget(row)
    setShowStatusModal(true)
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

  const columns = [
    {
      header: 'Merchant',
      key: 'name',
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
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'Active',
      key: 'is_active',
      width: '80px',
      render: (row) => {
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
  ]

  const { data, meta, isLoading, mutate } = useList(ENDPOINTS.merchants.list, {
    params: {
      page,
      'filter[q]': search || undefined,
      'filter[status]': activeTab !== 'all' ? activeTab : undefined
    }
  })

  const kpis = meta?.statistics
    ? [
        { ...defaultKpis[0], value: String(meta.statistics.total || meta.total || 0) },
        { ...defaultKpis[1], value: String(meta.statistics.approved || 0) },
        { ...defaultKpis[2], value: String(meta.statistics.pending || 0) },
        { ...defaultKpis[3], value: String(meta.statistics.rejected || 0) }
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
      >
        <StatusTabs tabs={statusTabs} active={activeTab} onChange={handleTabChange} />
      </FilterBar>

      {isLoading
        ? <TableSkeleton />
        : (
          <DataTable
            columns={columns}
            rows={data}
            loading={isLoading}
            onRowClick={(row) => router.push(`/merchants/${row.slug}`)}
          />
          )}

      {!isLoading && (
        <Pagination
          page={meta?.current_page || page}
          totalPages={meta?.last_page || 1}
          total={meta?.total || 0}
          perPage={meta?.per_page || 8}
          onPageChange={setPage}
        />
      )}
    </AppLayout>
  )
}
