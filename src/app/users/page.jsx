'use client'

import { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import useAuthStore from '@/stores/authStore'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import KPIStrip from '@/components/ui/KPIStrip'
import DataTable from '@/components/ui/DataTable'
import ActionMenu from '@/components/ui/ActionMenu'
import Button from '@/components/ui/Button'
import Pagination from '@/components/ui/Pagination'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useList from '@/hooks/useList'
import useDebouncedValue from '@/hooks/useDebouncedValue'
import useToast from '@/hooks/useToast'
import Toast from '@/components/ui/Toast'
import { ENDPOINTS } from '@/lib/endpoints'
import { getInitials, getRoleName, getUserStatus, formatDate } from '@/lib/user-utils'

const defaultKpis = [
  {
    label: 'Total Users',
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
    label: 'Locked Accounts',
    value: '—',
    color: 'red',
    icon: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>
  }
]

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

function getAvatarGradient (initials) {
  if (!initials) return avatarGradients[0]
  const code = initials.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  return avatarGradients[code % avatarGradients.length]
}

const roleBadgeStyles = {
  'Super Admin': 'bg-gradient-to-r from-brand-800 to-brand-600 text-white',
  'Merchant Admin': 'bg-blue-700 text-white',
  'Customer Support': 'bg-sky-700 text-white',
}

const statusDotColors = {
  active: 'bg-success',
  inactive: 'bg-neutral-300',
  locked: 'bg-error',
}

const statusTextColors = {
  active: 'text-neutral-700',
  inactive: 'text-neutral-400',
  locked: 'text-error',
}

export default function UsersPage () {
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.user)
  const permissions = useAuthStore((s) => s.permissions)
  const canCreate = permissions.includes('user.create')
  const canUpdate = permissions.includes('user.update')
  const canDelete = permissions.includes('user.delete')
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))
  const [search, setSearch] = useQueryState('q', parseAsString.withDefault(''))
  const [roleFilter, setRoleFilter] = useQueryState('role', parseAsString.withDefault(''))
  const [statusFilter, setStatusFilter] = useQueryState('status', parseAsString.withDefault(''))
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault(''))
  const [perPage, setPerPage] = useQueryState('per_page', parseAsInteger.withDefault(30))
  const debouncedSearch = useDebouncedValue(search, 300)
  const { toast, showToast, dismissToast } = useToast()

  const { data: apiData, meta, isLoading, isValidating, isFirstLoad, error } = useList(ENDPOINTS.users.list, {
    params: {
      page,
      include: 'roles',
      per_page: perPage,
      'filter[q]': debouncedSearch || undefined,
      'filter[role]': roleFilter || undefined,
      sort: sort || undefined
    }
  })

  const allRows = useMemo(() => {
    if (!apiData || apiData.length === 0) return []
    return apiData.map((user) => {
      const initials = getInitials(user.name)
      const role = getRoleName(user)
      const status = getUserStatus(user)
      return {
        ...user,
        initials,
        role: role || '—',
        status,
        lastLogin: formatDate(user.last_login_at || user.last_login),
        created: formatDate(user.created_at)
      }
    })
  }, [apiData])

  const rows = useMemo(() => {
    if (!statusFilter) return allRows
    return allRows.filter((r) => r.status === statusFilter)
  }, [allRows, statusFilter])

  const kpis = meta?.statistics
    ? [
        { ...defaultKpis[0], value: String(meta.statistics.total || meta.total || 0) },
        { ...defaultKpis[1], value: String(meta.statistics.active || 0) },
        { ...defaultKpis[2], value: String(meta.statistics.locked || 0) }
      ]
    : [
        { ...defaultKpis[0], value: meta?.total != null ? String(meta.total) : '—' },
        { ...defaultKpis[1], value: allRows.length > 0 ? String(allRows.filter((r) => r.status === 'active').length) : '—' },
        defaultKpis[2]
      ]

  const roleOptions = [
    { label: 'All Roles', value: '' },
    { label: 'Super Admin', value: 'super admin' },
    { label: 'Merchant Admin', value: 'merchant admin' },
    { label: 'Customer Support', value: 'customer support' },
  ]

  const statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
    { label: 'Locked', value: 'locked' },
  ]

  const handleUnsupported = (action) => {
    showToast({ title: `${action} not available`, description: 'This action is not yet supported by the backend API.', variant: 'warning' })
  }

  const columns = [
    {
      header: 'User',
      key: 'name',
      sortKey: 'name',
      render: (row) => {
        const isYou = currentUser && (String(currentUser.id) === String(row.id) || currentUser.email === row.email)
        return (
          <div className="flex items-center gap-3">
            <div className="relative flex-shrink-0">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-[13px] font-bold text-white font-display ${getAvatarGradient(row.initials)}`}>
                {row.initials}
              </div>
              {isYou && (
                <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-action text-white text-[7px] font-bold flex items-center justify-center ring-2 ring-white">
                  <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12" /></svg>
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-semibold text-neutral-900">{row.name}</span>
                {isYou && <span className="text-[9px] font-bold text-action bg-action/10 px-1.5 py-0.5 rounded-full">YOU</span>}
              </div>
              <div className="text-[11px] text-neutral-400">{row.email}</div>
            </div>
          </div>
        )
      }
    },
    {
      header: 'Role',
      key: 'role',
      render: (row) => (
        <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${roleBadgeStyles[row.role] || 'bg-neutral-100 text-neutral-700'}`}>
          {row.role}
        </span>
      )
    },
    {
      header: 'Status',
      key: 'status',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <span className={`w-[7px] h-[7px] rounded-full flex-shrink-0 ${statusDotColors[row.status]}`} />
          <span className={`text-[12px] font-medium capitalize ${statusTextColors[row.status]}`}>
            {row.status ? row.status.charAt(0).toUpperCase() + row.status.slice(1) : '—'}
          </span>
        </div>
      )
    },
    {
      header: 'Last Login',
      key: 'lastLogin',
      render: (row) => (
        <span className={`text-[13px] ${row.status === 'inactive' || row.status === 'locked' ? 'text-neutral-400' : 'text-neutral-600'}`}>
          {row.lastLogin}
        </span>
      )
    },
    {
      header: 'Created',
      key: 'created',
      sortKey: 'created_at',
      render: (row) => <span className="text-[13px] text-neutral-400">{row.created}</span>
    },
    {
      header: 'Actions',
      key: 'actions',
      width: '80px',
      render: (row) => (
        <ActionMenu
          items={[
            ...(row.status === 'locked'
              ? [
                  canUpdate && { label: 'Unlock', icon: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 9.9-1" /></>, onClick: () => handleUnsupported('Unlock') },
                  canDelete && { label: 'Delete', icon: <><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></>, onClick: () => handleUnsupported('Delete'), danger: true },
                ]
              : [
                  canUpdate && { label: 'Edit', icon: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></>, onClick: () => router.push(`/users/create?edit=${row.id}`) },
                  canUpdate && { label: 'Lock', icon: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>, onClick: () => handleUnsupported('Lock'), danger: true },
                ]
            ),
          ].filter(Boolean)}
        />
      )
    }
  ]

  if (isFirstLoad) return (
    <AppLayout breadcrumbs={['Admin', 'Users']}>
      <PageSkeleton />
    </AppLayout>
  )

  return (
    <AppLayout breadcrumbs={['Admin', 'Users & Roles']}>
      <div className="pb-4 max-w-[1400px]">
      <PageHeader
        title="User Management"
        subtitle="Manage platform administrators and staff accounts"
      >
        {canCreate && (
          <Button variant="action" onClick={() => router.push('/users/create')} icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" /></svg>}>
            Invite User
          </Button>
        )}
      </PageHeader>

      <KPIStrip items={kpis} />

      <div className="bg-surface-base border border-neutral-200 rounded-lg p-3.5 flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => { setSearch(e.target.value || null); setPage(null) }}
            className="w-[280px] bg-neutral-50 border border-neutral-200 rounded-md py-2 pl-9 pr-3 text-[13px] text-neutral-700 outline-none font-body placeholder:text-neutral-400 focus:border-action focus:ring-1 focus:ring-action/20 transition-colors"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value || null); setPage(null) }}
          className="h-[34px] bg-neutral-50 border border-neutral-200 rounded-md px-3 text-[12px] font-medium text-neutral-600 outline-none cursor-pointer font-body focus:border-action"
        >
          {roleOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value || null); setPage(null) }}
          className="h-[34px] bg-neutral-50 border border-neutral-200 rounded-md px-3 text-[12px] font-medium text-neutral-600 outline-none cursor-pointer font-body focus:border-action"
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value || null); setPage(null) }}
          className="h-[34px] bg-neutral-50 border border-neutral-200 rounded-md px-2 text-[12px] font-medium text-neutral-600 outline-none cursor-pointer font-body focus:border-action"
        >
          <option value="">Sort by</option>
          <option value="name">Name A-Z</option>
          <option value="-name">Name Z-A</option>
          <option value="email">Email A-Z</option>
          <option value="-email">Email Z-A</option>
          <option value="created_at">Oldest first</option>
          <option value="-created_at">Newest first</option>
        </select>
        <div className="ml-auto">
          <Button variant="ghost" icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /></svg>} disabled>
            Deactivate (0)
          </Button>
        </div>
      </div>

      <div className="bg-surface-base border border-neutral-200 rounded-lg shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
          <span className="text-[14px] font-semibold text-neutral-900 font-display">All Users</span>
          <span className="text-[12px] text-neutral-400">Showing {rows.length} of {meta?.total || allRows.length || 0} users</span>
        </div>
        <DataTable
          columns={columns}
          rows={rows}
          loading={isLoading}
          validating={isValidating}
          onRowClick={(row) => router.push(`/users/${row.id}`)}
          sort={sort}
          onSort={(s) => { setSort(s || null); setPage(null) }}
        />
        <div className='flex items-center justify-between'>
          <Pagination
            page={meta?.current_page || page}
            totalPages={meta?.last_page || 1}
            total={meta?.total || 0}
            perPage={meta?.per_page || perPage}
            onChange={setPage}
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
      </div>

      {error && !isLoading && rows.length === 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-2 text-red-400">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-[14px] font-semibold text-red-700 mb-1">Unable to load users</p>
          <p className="text-[12px] text-red-500">
            {error.status === 403
              ? 'You do not have permission to view users. Contact your administrator.'
              : 'An error occurred while fetching users. Please try again later.'}
          </p>
        </div>
      )}
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />
    </AppLayout>
  )
}
