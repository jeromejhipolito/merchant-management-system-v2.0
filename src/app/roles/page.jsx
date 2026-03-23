'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs'
import AppLayout from '@/components/layout/AppLayout'
import PageHeader from '@/components/ui/PageHeader'
import Button from '@/components/ui/Button'
import PageSkeleton from '@/components/ui/PageSkeleton'
import useList from '@/hooks/useList'
import useMutation from '@/hooks/useMutation'
import useDebouncedValue from '@/hooks/useDebouncedValue'
import useAuthStore from '@/stores/authStore'
import { ENDPOINTS } from '@/lib/endpoints'
import api from '@/lib/api'
import Modal from '@/components/ui/Modal'
import { parsePermissionGroups, formatDate } from '@/lib/role-utils'

function RoleIcon({ iconBg, type }) {
  const icons = {
    'Super Admin': <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    'Admin': <><circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 10-16 0" /><path d="M16 11l2 2 4-4" /></>,
    'Moderator': <><path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3H14z" /><path d="M7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3" /></>,
    'Support': <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />,
    'Merchant Owner': <><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
    'Store Manager': <><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" /></>,
  }
  const defaultIcon = <><circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 10-16 0" /></>
  return (
    <div className={`w-11 h-11 rounded-[12px] flex items-center justify-center flex-shrink-0 bg-gradient-to-br ${iconBg || 'from-neutral-400 to-neutral-600'}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {icons[type] || defaultIcon}
      </svg>
    </div>
  )
}

function AvatarStack({ avatars, userCount }) {
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex items-center">
        {(avatars || []).map((av, i) => (
          av.isMore
            ? <div key={i} className="w-6 h-6 rounded-full border-2 border-surface-base bg-neutral-200 text-[9px] font-bold text-neutral-500 flex items-center justify-center -ml-1.5">{av.initials}</div>
            : <div key={i} className={`w-6 h-6 rounded-full border-2 border-surface-base bg-gradient-to-br ${av.bg || 'from-neutral-400 to-neutral-600'} text-[9px] font-bold text-white flex items-center justify-center font-display ${i > 0 ? '-ml-1.5' : ''}`}>{av.initials}</div>
        ))}
      </div>
      <span className="text-[12px] text-neutral-400">{userCount ?? 0} user{userCount !== 1 ? 's' : ''} assigned</span>
    </div>
  )
}

function UserListItem ({ user }) {
  const initials = (user.name || user.email || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <div className="flex items-center gap-2.5 py-2 px-3 hover:bg-neutral-50 rounded-lg transition-colors">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-[10px] font-bold text-white flex items-center justify-center font-display flex-shrink-0">{initials}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-semibold text-neutral-800 truncate">{user.name || '—'}</div>
        <div className="text-[11px] text-neutral-400 truncate">{user.email}</div>
      </div>
    </div>
  )
}

function RoleCard({ role, roleUsers, onEdit, onDelete, onDuplicate, duplicatingId }) {
  const isDuplicating = duplicatingId === role.id
  const usersCount = role.users_count ?? role.users ?? 0
  return (
    <div className="bg-surface-base border border-neutral-200 rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md hover:-translate-y-px">
      <div className="p-5 border-b border-neutral-100">
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <RoleIcon iconBg={role.icon_bg ?? role.iconBg} type={role.name} />
          <div className="flex-1">
            <div className="font-display text-[15px] font-bold text-neutral-900 leading-tight">{role.name}</div>
            <div className="text-[12px] text-neutral-500 mt-0.5 leading-snug">{role.description}</div>
          </div>
        </div>
        <AvatarStack avatars={
          roleUsers
            ? roleUsers.slice(0, 3).map((u) => ({
              initials: (u.name || u.first_name || u.email || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
              bg: 'from-brand-400 to-brand-600'
            })).concat(roleUsers.length > 3 ? [{ isMore: true, initials: `+${roleUsers.length - 3}` }] : [])
            : []
        } userCount={usersCount} />
      </div>

      {roleUsers && roleUsers.length > 0 && (
        <div className="px-4 py-3 border-b border-neutral-100">
          <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wide mb-1.5">Assigned Users</div>
          <div className="flex flex-col gap-0.5 max-h-[180px] overflow-y-auto">
            {roleUsers.map((user) => (
              <UserListItem key={user.id ?? user.email} user={user} />
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-4 px-5 py-3.5 bg-surface-raised border-b border-neutral-100">
        <div className="flex flex-col gap-0.5">
          <div className="font-display text-[20px] font-bold text-neutral-900 leading-none">{role.users_count ?? role.users ?? 0}</div>
          <div className="text-[11px] text-neutral-400 font-medium">Users</div>
        </div>
        <div className="w-px bg-neutral-200 self-stretch" />
        <div className="flex flex-col gap-0.5">
          <div className="font-display text-[20px] font-bold text-action leading-none">{role.permissions_count ?? role.permissions ?? 0}</div>
          <div className="text-[11px] text-neutral-400 font-medium">Permissions</div>
        </div>
        <div className="w-px bg-neutral-200 self-stretch" />
        <div className="flex flex-col gap-0.5">
          <div className="font-display text-[20px] font-bold text-info leading-none">{role.guard_name ?? 'web'}</div>
          <div className="text-[11px] text-neutral-400 font-medium">Guard</div>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-neutral-100 flex items-center justify-between">
        <div className="flex items-center gap-1 text-[11px] text-neutral-400">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
          Created {formatDate(role.created_at ?? role.createdDate)}
        </div>
        <div className="flex items-center gap-1.5">
          {onDuplicate && (
            <button
              onClick={() => onDuplicate(role)}
              disabled={isDuplicating}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-neutral-600 border border-neutral-200 rounded-md bg-surface-base transition-colors ${isDuplicating ? 'opacity-60 cursor-not-allowed' : 'hover:bg-neutral-50 hover:border-neutral-300 cursor-pointer'}`}
            >
              {isDuplicating
                ? <svg className="animate-spin" width="11" height="11" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" /><path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
                : <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2" /></svg>}
              {isDuplicating ? 'Duplicating...' : 'Duplicate'}
            </button>
          )}
          {onEdit && (
            <button
              onClick={() => onEdit(role)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-action border border-action/30 rounded-md bg-action-light hover:bg-action/15 transition-colors cursor-pointer"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(role)}
              className="w-[30px] h-[30px] inline-flex items-center justify-center text-neutral-400 border border-neutral-200 rounded-md bg-surface-base hover:bg-error-light hover:border-error hover:text-error transition-colors cursor-pointer"
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /></svg>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const ROLE_BADGE_COLORS = {
  'super admin': 'bg-purple-100 text-purple-700 border-purple-200',
  'super-admin': 'bg-purple-100 text-purple-700 border-purple-200',
  merchant: 'bg-blue-100 text-blue-700 border-blue-200',
  'merchant admin': 'bg-teal-100 text-teal-700 border-teal-200',
  'customer support': 'bg-amber-100 text-amber-700 border-amber-200',
  admin: 'bg-indigo-100 text-indigo-700 border-indigo-200'
}

function RoleBadge ({ name }) {
  const colorClass = ROLE_BADGE_COLORS[name.toLowerCase()] || 'bg-neutral-100 text-neutral-600 border-neutral-200'
  return (
    <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-[2px] rounded-md border ${colorClass}`}>
      {name}
    </span>
  )
}

export default function RolesPage() {
  const router = useRouter()
  const { permissions } = useAuthStore()
  const canCreate = permissions.includes('role.create')
  const canUpdate = permissions.includes('role.update')
  const canDelete = permissions.includes('role.delete')
  const [activeTab, setActiveTab] = useQueryState('tab', parseAsString.withDefault('roles'))
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1))

  const [permissionGroups, setPermissionGroups] = useState([])
  const [rolePermissionMap, setRolePermissionMap] = useState({})
  const [permissionsLoading, setPermissionsLoading] = useState(false)
  const permsFetched = useRef(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [duplicatingId, setDuplicatingId] = useState(null)

  const [roleUsersMap, setRoleUsersMap] = useState({})

  const [permSearch, setPermSearch] = useQueryState('pq', parseAsString.withDefault(''))
  const [permGroupFilter, setPermGroupFilter] = useQueryState('group', parseAsString.withDefault(''))
  const [expandedGroups, setExpandedGroups] = useState(new Set())
  const debouncedSearch = useDebouncedValue(permSearch)

  const { data: apiData, meta, isLoading, isFirstLoad, isValidating, error, refresh } = useList(ENDPOINTS.roles.list, {
    params: { page }
  })
  const { mutate: deleteRole } = useMutation('delete')

  useEffect(() => {
    if (!apiData || apiData.length === 0) return
    const rolesToFetch = apiData
      .filter((r) => (r.users_count ?? 0) > 0 && !roleUsersMap[r.id])
      .slice(0, 5)
    if (rolesToFetch.length === 0) return

    Promise.all(
      rolesToFetch.map((r) =>
        api.get(ENDPOINTS.roles.detail(r.id) + '?include=users')
          .then((res) => {
            const included = res?.data?.included || res?.included || []
            const users = included
              .filter((item) => item.type === 'users')
              .map((item) => ({ id: item.id, ...(item.attributes || {}) }))
            return { roleId: r.id, users }
          })
          .catch(() => ({ roleId: r.id, users: [] }))
      )
    ).then((results) => {
      const newMap = {}
      results.forEach(({ roleId, users }) => {
        if (users.length > 0) newMap[roleId] = users
      })
      if (Object.keys(newMap).length > 0) {
        setRoleUsersMap((prev) => ({ ...prev, ...newMap }))
      }
    })
  }, [apiData])

  useEffect(() => {
    if (activeTab !== 'permissions' || permsFetched.current) return
    permsFetched.current = true
    setPermissionsLoading(true)

    Promise.all([
      api.get(ENDPOINTS.permissions.groups + '?page[size]=100'),
      api.get(ENDPOINTS.roles.list + '?include=permissions')
    ]).then(([groupsRes, rolesRes]) => {
      const rawGroups = groupsRes?.data?.data || groupsRes?.data || []
      const parsed = parsePermissionGroups(rawGroups)
      setPermissionGroups(parsed)
      setExpandedGroups(new Set(parsed.map((g) => g.id ?? g.name)))

      const rolesData = rolesRes?.data?.data || rolesRes?.data || []
      const map = {}
      rolesData.forEach((role) => {
        const roleName = role.attributes?.name || role.name || ''
        const perms = role.relationships?.permissions?.data || []
        perms.forEach((p) => {
          const permName = p.attributes?.name || p.name || ''
          if (permName) {
            if (!map[permName]) map[permName] = []
            if (!map[permName].includes(roleName)) map[permName].push(roleName)
          }
        })
      })
      setRolePermissionMap(map)
    }).catch(() => {}).finally(() => setPermissionsLoading(false))
  }, [activeTab])

  const filteredGroups = useMemo(() => {
    let groups = permissionGroups
    if (permGroupFilter) {
      groups = groups.filter((g) => g.name === permGroupFilter)
    }
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      groups = groups.map((g) => ({
        ...g,
        permissions: g.permissions.filter((p) =>
          p.name.toLowerCase().includes(q) || p.label.toLowerCase().includes(q)
        )
      })).filter((g) => g.permissions.length > 0)
    }
    return groups
  }, [permissionGroups, permGroupFilter, debouncedSearch])

  const totalPermsCount = permissionGroups.reduce((sum, g) => sum + g.permissions.length, 0)
  const filteredPermsCount = filteredGroups.reduce((sum, g) => sum + g.permissions.length, 0)
  const assignedCount = permissionGroups.reduce((sum, g) =>
    sum + g.permissions.filter((p) => rolePermissionMap[p.name]?.length > 0).length, 0)
  const unassignedCount = totalPermsCount - assignedCount

  const handleEdit = (role) => {
    router.push(`/roles/create?edit=${role.id}`)
  }

  const handleDelete = (role) => {
    setDeleteTarget(role)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteRole(ENDPOINTS.roles.detail(deleteTarget.id))
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setDeleteTarget(null)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDuplicate = async (role) => {
    setDuplicatingId(role.id)
    try {
      const permsRes = await api.get(ENDPOINTS.roles.detail(role.id) + '?include=permissions')
      const included = permsRes?.data?.included || permsRes?.included || []
      const permNames = included
        .filter((item) => item.type === 'permissions')
        .map((item) => item.attributes?.name || item.name)
        .filter(Boolean)

      await api.post(ENDPOINTS.roles.list, {
        name: `${role.name} (Copy)`,
        label: `${role.name} (Copy)`,
        description: role.description || '',
        permissions: permNames
      })
      refresh()
    } catch (err) {
    } finally {
      setDuplicatingId(null)
    }
  }

  const totalRoles = meta?.total ?? apiData.length
  const totalUsers = meta?.statistics?.total_users ?? apiData.reduce((sum, r) => sum + (r.users_count ?? r.users ?? 0), 0)
  const totalPermissions = meta?.statistics?.total_permissions ?? apiData.reduce((sum, r) => sum + (r.permissions_count ?? r.permissions ?? 0), 0)

  if (isFirstLoad) return (
    <AppLayout breadcrumbs={['Admin', 'Roles']}>
      <PageSkeleton />
    </AppLayout>
  )

  return (
    <AppLayout breadcrumbs={['Admin', 'Users & Roles', 'Roles']}>
      <div className="max-w-[1400px]">
        <PageHeader title="Role Management" subtitle="Define roles and permission sets">
          {canCreate && (
            <Button variant="action" onClick={() => router.push('/roles/create')} icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>}>
              Create Role
            </Button>
          )}
        </PageHeader>

        <div className="flex gap-0.5 bg-neutral-100 rounded-lg p-[3px] mb-7 w-fit">
          <button
            onClick={() => setActiveTab('roles')}
            className={`flex items-center gap-1.5 px-5 py-[7px] rounded-md text-[13px] font-medium transition-all cursor-pointer ${activeTab === 'roles' ? 'bg-surface-base text-neutral-800 font-semibold shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" /></svg>
            Roles
            <span className={`text-[11px] font-semibold px-1.5 py-[1px] rounded-full ${activeTab === 'roles' ? 'bg-action-light text-action' : 'bg-neutral-200 text-neutral-500'}`}>{totalRoles}</span>
          </button>
          <button
            onClick={() => setActiveTab('permissions')}
            className={`flex items-center gap-1.5 px-5 py-[7px] rounded-md text-[13px] font-medium transition-all cursor-pointer ${activeTab === 'permissions' ? 'bg-surface-base text-neutral-800 font-semibold shadow-sm' : 'text-neutral-500 hover:text-neutral-700'}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
            Permissions
            <span className={`text-[11px] font-semibold px-1.5 py-[1px] rounded-full ${activeTab === 'permissions' ? 'bg-action-light text-action' : 'bg-neutral-200 text-neutral-500'}`}>{totalPermissions}</span>
          </button>
        </div>

        {activeTab === 'roles' && (
          <>
            {apiData.length === 0 && !isLoading && !isValidating ? (
              <div className="bg-surface-base border border-neutral-200 rounded-xl p-8 text-center">
                {error
                  ? (
                    <div>
                      <div className="text-[14px] font-semibold text-red-600 mb-1">{error.status === 403 ? 'Access Denied' : 'Failed to load roles'}</div>
                      <div className="text-[13px] text-neutral-500">{error.message || 'An error occurred while fetching roles.'}</div>
                    </div>
                    )
                  : <span className="text-neutral-400">No roles found</span>}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-5 max-[1200px]:grid-cols-1">
                {apiData.map((role) => (
                  <RoleCard key={role.id ?? role.name} role={role} roleUsers={roleUsersMap[role.id]} onEdit={canUpdate ? handleEdit : undefined} onDelete={canDelete ? handleDelete : undefined} onDuplicate={canCreate ? handleDuplicate : undefined} duplicatingId={duplicatingId} />
                ))}
              </div>
            )}

            <div className="mt-7 bg-surface-base border border-neutral-200 rounded-xl p-4 px-6 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div>
                  <div className="text-[11px] text-neutral-400 uppercase tracking-wide font-semibold mb-0.5">Total Roles</div>
                  <div className="font-display text-[20px] font-bold text-neutral-900">{totalRoles}</div>
                </div>
                <div className="w-px h-9 bg-neutral-200" />
                <div>
                  <div className="text-[11px] text-neutral-400 uppercase tracking-wide font-semibold mb-0.5">Total Assigned Users</div>
                  <div className="font-display text-[20px] font-bold text-action">{totalUsers}</div>
                </div>
                <div className="w-px h-9 bg-neutral-200" />
                <div>
                  <div className="text-[11px] text-neutral-400 uppercase tracking-wide font-semibold mb-0.5">Total Permissions</div>
                  <div className="font-display text-[20px] font-bold text-info">{totalPermissions}</div>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('permissions')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-neutral-700 border border-neutral-200 rounded-lg bg-surface-base hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
                Manage All Permissions
              </button>
            </div>
          </>
        )}

        {activeTab === 'permissions' && (
          <>
            {permissionsLoading ? (
              <div className="flex justify-center py-12">
                <div className="text-[13px] text-neutral-400">Loading permissions...</div>
              </div>
            ) : permissionGroups.length === 0 ? (
              <div className="bg-surface-base border border-neutral-200 rounded-xl p-8 text-center text-neutral-400">
                No permission groups configured
              </div>
            ) : (
              <>
                <div className="bg-surface-base border border-neutral-200 rounded-xl p-4 px-6 shadow-sm flex items-center gap-6 mb-5">
                  <div>
                    <div className="text-[11px] text-neutral-400 uppercase tracking-wide font-semibold mb-0.5">Groups</div>
                    <div className="font-display text-[20px] font-bold text-neutral-900">{permissionGroups.length}</div>
                  </div>
                  <div className="w-px h-9 bg-neutral-200" />
                  <div>
                    <div className="text-[11px] text-neutral-400 uppercase tracking-wide font-semibold mb-0.5">Permissions</div>
                    <div className="font-display text-[20px] font-bold text-action">{totalPermsCount}</div>
                  </div>
                  <div className="w-px h-9 bg-neutral-200" />
                  <div>
                    <div className="text-[11px] text-neutral-400 uppercase tracking-wide font-semibold mb-0.5">Assigned</div>
                    <div className="font-display text-[20px] font-bold text-emerald-600">{assignedCount}</div>
                  </div>
                  <div className="w-px h-9 bg-neutral-200" />
                  <div>
                    <div className="text-[11px] text-neutral-400 uppercase tracking-wide font-semibold mb-0.5">Unassigned</div>
                    <div className="font-display text-[20px] font-bold text-neutral-400">{unassignedCount}</div>
                  </div>
                </div>

                <div className="bg-surface-base border border-neutral-200 rounded-lg p-3.5 flex items-center gap-3 mb-5">
                  <div className="flex-1 relative">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>
                    <input
                      type="text"
                      placeholder="Search permissions..."
                      value={permSearch}
                      onChange={(e) => setPermSearch(e.target.value || null)}
                      className="w-full pl-9 pr-3 py-2 text-[13px] border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-action/20 focus:border-action"
                    />
                  </div>
                  <select
                    value={permGroupFilter}
                    onChange={(e) => setPermGroupFilter(e.target.value || null)}
                    className="px-3 py-2 text-[13px] border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-action/20 focus:border-action cursor-pointer"
                  >
                    <option value="">All Groups</option>
                    {permissionGroups.map((g) => (
                      <option key={g.id ?? g.name} value={g.name}>{g.name}</option>
                    ))}
                  </select>
                  <div className="text-[12px] text-neutral-500 whitespace-nowrap">
                    Showing {filteredPermsCount} of {totalPermsCount} permissions across {filteredGroups.length} group{filteredGroups.length !== 1 ? 's' : ''}
                  </div>
                </div>

                {filteredGroups.length === 0 ? (
                  <div className="bg-surface-base border border-neutral-200 rounded-xl p-8 text-center">
                    <div className="text-[13px] text-neutral-400 mb-3">No permissions found matching your search</div>
                    <button
                      onClick={() => { setPermSearch(null); setPermGroupFilter(null) }}
                      className="text-[13px] font-semibold text-action hover:text-action/80 bg-transparent border-none cursor-pointer"
                    >
                      Clear filters
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {filteredGroups.map((group) => {
                      const isExpanded = expandedGroups.has(group.id ?? group.name)
                      const groupRoles = new Set()
                      group.permissions.forEach((p) => {
                        (rolePermissionMap[p.name] || []).forEach((r) => groupRoles.add(r))
                      })

                      return (
                        <div key={group.id ?? group.name} className="bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden">
                          <button
                            onClick={() => {
                              setExpandedGroups((prev) => {
                                const next = new Set(prev)
                                const key = group.id ?? group.name
                                if (next.has(key)) next.delete(key)
                                else next.add(key)
                                return next
                              })
                            }}
                            className="w-full px-5 py-3.5 flex items-center justify-between cursor-pointer hover:bg-neutral-50 transition-colors bg-transparent border-none text-left"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-[13px] font-semibold text-neutral-800">{group.name}</span>
                              <span className="inline-flex items-center text-[10px] font-semibold px-2 py-[2px] rounded-full bg-neutral-100 text-neutral-500">
                                {group.permissions.length} permission{group.permissions.length !== 1 ? 's' : ''}
                              </span>
                              {groupRoles.size > 0 && (
                                <span className="text-[11px] text-neutral-400">
                                  Used by {groupRoles.size} role{groupRoles.size !== 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                            <svg
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className={`text-neutral-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                            >
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </button>

                          {isExpanded && (
                            <div className="border-t border-neutral-200">
                              {group.permissions.map((perm, idx) => {
                                const roles = rolePermissionMap[perm.name] || []
                                return (
                                  <div
                                    key={perm.name}
                                    className={`px-5 py-3 flex items-center justify-between gap-4 ${idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/50'} hover:bg-neutral-50 transition-colors`}
                                  >
                                    <div className="flex-1 min-w-0">
                                      <div className="text-[13px] font-medium text-neutral-900">{perm.label}</div>
                                      <div className="font-mono text-[11px] text-neutral-500">{perm.name}</div>
                                      {perm.description && (
                                        <div className="text-[11px] text-neutral-400 mt-0.5">{perm.description}</div>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1.5 flex-wrap justify-end flex-shrink-0">
                                      {roles.length > 0
                                        ? roles.map((r) => <RoleBadge key={r} name={r} />)
                                        : <span className="text-[11px] text-neutral-300 italic">Unassigned</span>}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isLoading={isDeleting}
        variant='delete'
        title={`Delete "${deleteTarget?.name}"?`}
        message={`Are you sure you want to delete this role?${(deleteTarget?.users_count ?? 0) > 0 ? ` ${deleteTarget.users_count} user(s) currently have this role assigned.` : ''} This action cannot be undone.`}
        consequences={(deleteTarget?.users_count ?? 0) > 0 ? [`${deleteTarget.users_count} user(s) will lose this role's permissions`] : []}
      />
    </AppLayout>
  )
}
