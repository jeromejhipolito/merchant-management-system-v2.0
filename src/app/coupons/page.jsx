'use client'

import { useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import FilterBar, { FilterSelect } from '@/components/ui/FilterBar'
import AsyncFilterSelect from '@/components/ui/AsyncFilterSelect'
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
import useAuthStore from '@/stores/authStore'
import api from '@/lib/api'
import { ENDPOINTS } from '@/lib/endpoints'

const defaultKpis = [
  {
    label: 'Total Coupons',
    value: '—',
    color: 'blue',
    icon: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" /></>
  },
  {
    label: 'Active',
    value: '—',
    color: 'green',
    icon: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>
  },
  {
    label: 'Redeemed Today',
    value: '—',
    color: 'brand',
    icon: <><polyline points="20 12 20 22 4 22 4 12" /><rect x="2" y="7" width="20" height="5" /><path d="M12 22V7" /><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" /><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" /></>
  },
  {
    label: 'Total Redeemed',
    value: '—',
    color: 'amber',
    icon: <><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></>
  }
]

const typeColors = {
  percentage: 'bg-action-light text-green-700',
  fixed_amount: 'bg-info-light text-blue-700',
  buy_x_get_y: 'bg-purple-100 text-purple-700',
  freebies: 'bg-warning-light text-amber-700',
}

const discountColors = {
  percentage: 'text-action',
  fixed_amount: 'text-info',
  buy_x_get_y: 'text-purple-700',
  freebies: 'text-action',
}

function formatLabel (value) {
  if (!value || typeof value !== 'string') return '—'
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

function formatDate (dateStr) {
  if (!dateStr) return '—'
  const cleaned = String(dateStr).trim().split(' ')[0]
  const d = new Date(cleaned + 'T00:00:00')
  if (isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function CouponsPage () {
  const router = useRouter()
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault(''))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [perPage, setPerPage] = useQueryState('per_page', parseAsInteger.withDefault(15))
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('-created_at'))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [typeFilter, setTypeFilter] = useQueryState('type', parseAsString.withDefault(''))
  const [merchantFilter, setMerchantFilter] = useQueryState('merchant', parseAsString.withDefault(''))
  const [showDeleted, setShowDeleted] = useQueryState('deleted', parseAsString.withDefault(''))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const { toast, showToast, dismissToast } = useToast()
  const { mutate: deleteMutate, isLoading: isDeleting } = useMutation('delete')
  const { mutate: restoreMutate, isLoading: isRestoring } = useMutation('patch')
  const permissions = useAuthStore((s) => s.permissions)
  const canCreate = permissions.includes('coupon.create')
  const canUpdate = permissions.includes('coupon.update')
  const canDelete = permissions.includes('coupon.delete')

  const isShowingDeleted = showDeleted === 'true'

  const { data: apiData, meta, isLoading, isValidating, isFirstLoad, mutate: refreshList } = useList(ENDPOINTS.promotions.list, {
    params: {
      page,
      per_page: perPage,
      sort: sort || undefined,
      'filter[q]': search || undefined,
      'filter[status]': (!isShowingDeleted && activeTab) ? activeTab : undefined,
      'filter[discount_type]': (!isShowingDeleted && typeFilter) ? typeFilter : undefined,
      'filter[merchant_id]': (!isShowingDeleted && merchantFilter) ? merchantFilter : undefined,
      'filter[trashed]': isShowingDeleted ? 'only' : undefined
    }
  })

  const { data: allCoupons, meta: globalMeta } = useList(ENDPOINTS.promotions.list, {
    params: { per_page: 500 }
  })

  const { data: merchantsList } = useList(ENDPOINTS.merchants.list, {
    params: { per_page: 500 }
  })

  const stats = globalMeta?.statistics
  const redeemedToday = stats?.redeemed_today || 0
  const redeemedYesterday = stats?.redeemed_yesterday || 0
  const diff = redeemedToday - redeemedYesterday
  const redeemedTrend = diff !== 0
    ? {
        direction: diff > 0 ? 'up' : 'down',
        label: `${diff > 0 ? '+' : ''}${diff} vs yesterday`
      }
    : { direction: 'neutral', label: 'same as yesterday' }
  const kpis = stats
    ? [
        { ...defaultKpis[0], value: String(stats.total || 0) },
        { ...defaultKpis[1], value: String(stats.active || 0) },
        { ...defaultKpis[2], value: String(redeemedToday), trend: redeemedTrend },
        { ...defaultKpis[3], value: String(stats.total_redeemed || 0) }
      ]
    : defaultKpis

  const statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'running' },
    { label: 'Scheduled', value: 'scheduled' },
    { label: 'Pending', value: 'pending' },
    { label: 'Under Review', value: 'under_review' },
    { label: 'Approved', value: 'approved' },
    { label: 'Generating', value: 'generating_coupons' },
    { label: 'Paused', value: 'paused' },
    { label: 'Rejected', value: 'rejected' },
    { label: 'Expired', value: 'expired' },
    { label: 'Draft', value: 'draft' },
  ]

  const typeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Percentage', value: 'percentage' },
    { label: 'Fixed Amount', value: 'fixed_amount' },
    { label: 'Buy X Get Y', value: 'buy_x_get_y' },
    { label: 'Freebies', value: 'freebies' },
  ]

  const merchantNameMap = useMemo(() => {
    const map = {}
    ;(merchantsList || []).forEach((m) => {
      if (m.id) {
        map[m.id] = m.name || m.business_name || `Store ${m.id}`
      }
    })
    return map
  }, [merchantsList])

  const couponMerchants = useMemo(() => {
    const map = { ...merchantNameMap }
    ;(allCoupons || []).forEach((c) => {
      const merchants = c.applicableMerchants || []
      merchants.forEach((m) => {
        if (m.id) {
          map[m.id] = m.name || m.business_name || map[m.id] || `Store ${m.id}`
        }
      })
      const ids = c.merchant_ids || []
      ids.forEach((id) => {
        if (!map[id]) map[id] = `Store ${id}`
      })
    })
    return map
  }, [allCoupons, merchantNameMap])

  const merchantMap = couponMerchants

  const merchantOptions = [
    { label: 'All Stores', value: '' },
    ...Object.entries(couponMerchants)
      .sort(([, a], [, b]) => a.localeCompare(b))
      .map(([id, name]) => ({ label: name, value: String(id) }))
  ]

  const handleStatusChange = (val) => {
    setActiveTab(val || null)
    setPage(null)
  }

  const handleTypeChange = (val) => {
    setTypeFilter(val || null)
    setPage(null)
  }

  const handleMerchantChange = (val) => {
    setMerchantFilter(val || null)
    setPage(null)
  }

  const handleToggleDeleted = () => {
    setShowDeleted(isShowingDeleted ? null : 'true')
    setActiveTab(null)
    setTypeFilter(null)
    setMerchantFilter(null)
    setPage(null)
  }

  const handleRestore = useCallback(async (coupon) => {
    try {
      await restoreMutate(ENDPOINTS.promotions.restore(coupon.id))
      showToast({ title: 'Coupon restored', description: `${coupon.name || coupon.coupon_code} has been restored` })
      refreshList()
    } catch (err) {
      showToast({ title: 'Error', description: err?.message || 'Failed to restore coupon', variant: 'error' })
    }
  }, [restoreMutate, showToast, refreshList])

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return
    try {
      await deleteMutate(ENDPOINTS.promotions.destroy(deleteTarget.uuid))
      showToast({ title: 'Coupon deleted', description: `${deleteTarget.name || deleteTarget.coupon_code} has been removed` })
      setDeleteTarget(null)
      refreshList()
    } catch (err) {
      showToast({ title: 'Error', description: err?.message || err?.response?.data?.message || 'Failed to delete coupon', variant: 'error' })
      setDeleteTarget(null)
    }
  }, [deleteTarget, deleteMutate, showToast, refreshList])

  const handleExport = useCallback(async () => {
    try {
      const response = await api.get(ENDPOINTS.promotions.list, {
        params: {
          'filter[status]': activeTab || undefined,
          'filter[discount_type]': typeFilter || undefined,
          'filter[merchant_id]': merchantFilter || undefined,
          per_page: 1000
        }
      })
      const rows = response?.data?.data || response?.data || []
      if (!rows.length) {
        showToast({ title: 'No data', description: 'No coupons to export', variant: 'error' })
        return
      }
      const headers = ['Coupon Code', 'Name', 'Type', 'Discount', 'Store', 'Status', 'Start', 'Expiry']
      const csvRows = rows.map((r) => {
        const attr = r.attributes || r
        return [
          attr.coupon_code,
          attr.name,
          formatLabel(attr.discount_type),
          attr.discount_value,
          (attr.applicableMerchants || []).map((m) => m.name).join('; ') || (attr.merchant_ids || []).map((id) => merchantMap[id] || `Store ${id}`).join('; ') || '',
          attr.status,
          attr.coupon_start,
          attr.coupon_expiry
        ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
      })
      const csv = [headers.join(','), ...csvRows].join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `coupons-export-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
      showToast({ title: 'Export complete', description: `${rows.length} coupons exported` })
    } catch {
      showToast({ title: 'Export failed', description: 'Could not export coupons', variant: 'error' })
    }
  }, [activeTab, typeFilter, merchantFilter, merchantMap, showToast])

  const columns = [
    {
      header: 'Coupon',
      key: 'coupon_code',
      sortKey: 'coupon_code',
      render: (row) => {
        const banner = row.meta?.media?.banner || row.banner_url || row.banner
        return (
          <div className="flex items-center gap-2.5">
            {banner ? (
              <img src={banner} alt="" className="w-[58px] h-[36px] rounded-lg object-cover flex-shrink-0" />
            ) : (
              <div className="w-[58px] h-[36px] rounded-lg bg-neutral-100 flex-shrink-0 flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-500">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </div>
            )}
            <div>
              <div className="font-mono text-[13px] font-bold text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded inline-block">{row.coupon_code || '—'}</div>
              <div className="text-[12px] text-neutral-500 mt-0.5">{row.name || '—'}</div>
            </div>
          </div>
        )
      }
    },
    {
      header: 'Type',
      key: 'discount_type',
      sortKey: 'discount_type',
      render: (row) => {
        const t = row.discount_type || row.deal_type || '—'
        return (
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[12px] font-semibold ${typeColors[t] || 'bg-neutral-100 text-neutral-600'}`}>
            {formatLabel(t)}
          </span>
        )
      }
    },
    {
      header: 'Discount',
      key: 'discount_value',
      render: (row) => {
        const t = row.discount_type || row.deal_type || ''
        const val = row.discount_value ?? '—'
        if (t === 'buy_x_get_y') {
          return <span className={`text-[14px] font-bold font-display ${discountColors[t] || 'text-neutral-500'}`}>BOGO</span>
        }
        if (t === 'freebies') {
          return <span className={`text-[14px] font-bold font-display ${discountColors[t] || 'text-neutral-500'}`}>Free</span>
        }
        const prefix = t === 'fixed_amount' ? '₱' : ''
        const suffix = t === 'percentage' ? '%' : ''
        return (
          <span className={`text-[16px] font-bold font-display ${discountColors[t] || 'text-neutral-500'}`}>
            {val !== '—' ? `${prefix}${val}${suffix}` : '—'}
          </span>
        )
      }
    },
    {
      header: 'Store',
      key: 'merchant',
      render: (row) => {
        const merchants = row.applicableMerchants || []
        const ids = row.merchant_ids || []
        const names = merchants.length > 0
          ? merchants.map((m) => m.name || merchantMap[m.id] || `Store ${m.id}`)
          : ids.length > 0
            ? ids.map((id) => merchantMap[id] || `Store ${id}`)
            : []
        if (names.length === 0) return <span className="text-[12.5px] text-neutral-700">—</span>
        if (names.length === 1) return <span className="text-[12.5px] text-neutral-700">{names[0]}</span>
        return (
          <span className="text-[12.5px] text-neutral-700" title={names.join(', ')}>
            {names[0]} <span className="text-neutral-400">+{names.length - 1}</span>
          </span>
        )
      }
    },
    {
      header: 'Usage',
      key: 'claimed_count',
      render: (row) => {
        const current = row.claimed_count || 0
        const max = row.number_of_coupons || 0
        const pct = max > 0 ? Math.min((current / max) * 100, 100) : 0
        return (
          <div className="flex items-center gap-2 min-w-[100px]">
            <div className="flex-1 h-1 bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-action rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-[11px] font-mono text-neutral-500 whitespace-nowrap">
              {current.toLocaleString()}/{max.toLocaleString()}
            </span>
          </div>
        )
      }
    },
    {
      header: 'Valid Period',
      key: 'coupon_start',
      sortKey: 'coupon_start',
      render: (row) => {
        const start = formatDate(row.coupon_start)
        const end = row.coupon_expiry ? formatDate(row.coupon_expiry) : null
        const statusVal = typeof row.status === 'object' ? row.status?.value : row.status
        const isExpired = statusVal === 'expired'
        return (
          <div>
            <div className="text-[12px] font-medium text-neutral-700">
              {end ? `${start} – ${end}` : start}
            </div>
            {isExpired && <div className="text-[12px] text-error">Expired</div>}
          </div>
        )
      }
    },
    {
      header: 'Running',
      key: 'is_running',
      render: (row) => {
        const statusVal = typeof row.status === 'object' ? row.status?.value : row.status
        const now = new Date()
        const start = row.coupon_start ? new Date(String(row.coupon_start).trim().split(' ')[0] + 'T00:00:00') : null
        const end = row.coupon_expiry ? new Date(String(row.coupon_expiry).trim().split(' ')[0] + 'T23:59:59') : null
        const inDateRange = start && end && now >= start && now <= end
        const isRunning = inDateRange && (statusVal === 'running' || statusVal === 'active' || statusVal === 'approved')
        return (
          <div className='flex items-center gap-1.5'>
            <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-neutral-300'}`} />
            <span className={`text-[12px] font-medium ${isRunning ? 'text-green-700' : 'text-neutral-400'}`}>
              {isRunning ? 'Live' : 'Off'}
            </span>
          </div>
        )
      }
    },
    {
      header: 'Status',
      key: 'status',
      sortKey: 'status',
      render: (row) => <StatusBadge status={row.status} />
    },
    {
      header: 'Actions',
      key: 'actions',
      width: '60px',
      render: (row) => {
        const isDeleted = !!row.deleted_at
        return (
          <ActionMenu
            items={isDeleted
              ? [
                  { label: 'View', icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>, onClick: () => router.push(`/coupons/${row.id}`) },
                  ...(canDelete ? [{
                    label: 'Restore',
                    icon: <><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></>,
                    onClick: () => handleRestore({ id: row.id, name: row.name, coupon_code: row.coupon_code })
                  }] : [])
                ]
              : [
                  { label: 'View', icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></>, onClick: () => router.push(`/coupons/${row.id}`) },
                  canUpdate && { label: 'Edit', icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>, onClick: () => router.push(`/coupons/${row.id}/edit`) },
                  canDelete && { label: 'Delete', icon: <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></>, onClick: () => setDeleteTarget(row), danger: true },
                ].filter(Boolean)
            }
          />
        )
      }
    }
  ]

  if (isFirstLoad) return (
    <AppLayout breadcrumbs={['Operations', 'Coupons']}>
      <PageSkeleton />
    </AppLayout>
  )

  return (
    <AppLayout breadcrumbs={['Management', 'Coupons']}>
      <PageHeader
        title="Coupon Management"
        subtitle="Create and manage promotional coupons"
      >
        {canCreate && (
          <Button variant="action" icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>} onClick={() => router.push('/coupons/create-promotion')}>
            Create Coupon
          </Button>
        )}
      </PageHeader>

      <KPIStrip items={kpis} />

      <FilterBar
        searchPlaceholder="Search by code or title..."
        value={search}
        onSearch={(v) => { setSearch(v || null); setPage(null) }}
        actions={
          <div className="flex items-center gap-2">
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
            <Button variant="ghost" icon={<svg width='13' height='13' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>} onClick={handleExport}>
              Export
            </Button>
          </div>
        }
      >
        {!isShowingDeleted && <FilterSelect options={statusOptions} value={activeTab || ''} onChange={handleStatusChange} label="Filter by status" />}
        {!isShowingDeleted && <FilterSelect options={typeOptions} value={typeFilter || ''} onChange={handleTypeChange} label="Filter by type" />}
        {!isShowingDeleted && (
          <AsyncFilterSelect
            endpoint={ENDPOINTS.merchants.list}
            value={merchantFilter || ''}
            onChange={(val) => { setMerchantFilter(val || null); setPage(null) }}
            placeholder='All Stores'
            formatLabel={(m) => m.name || m.business_name || `Store ${m.id}`}
            aria-label='Filter by store'
          />
        )}
      </FilterBar>

      <DataTable
        columns={columns}
        rows={apiData}
        loading={isLoading}
        validating={isValidating}
        sort={sort}
        onSort={(s) => { setSort(s || null); setPage(null) }}
        onRowClick={(row) => router.push(`/coupons/${row.id}`)}
        emptyState={
          <div className="px-4 py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center mx-auto mb-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-400">
                <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                <line x1="7" y1="7" x2="7.01" y2="7" />
              </svg>
            </div>
            <div className="text-[14px] font-semibold text-neutral-700 mb-1">No coupons found</div>
            <div className="text-[13px] text-neutral-400">{search || activeTab || typeFilter || merchantFilter ? 'Try adjusting your filters or search terms.' : 'Get started by creating your first coupon.'}</div>
          </div>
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

      <Modal
        open={!!deleteTarget}
        variant="delete"
        title="Delete Coupon?"
        message={<span>Are you sure you want to delete <strong>{deleteTarget?.name || deleteTarget?.coupon_code}</strong>? This action cannot be undone.</span>}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isLoading={isDeleting}
      />

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
